import { DatePipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { UnloadingBayService } from './unloading-bay.service';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { TransporterBookingService } from 'src/app/services/transporter-booking.service';
import { AuthService } from 'src/app/auth/auth.service';

// ─── Validator: End DateTime must be after Start DateTime ────────────────────
export const endAfterStartValidator: ValidatorFn = (
  group: AbstractControl
): ValidationErrors | null => {
  const start = group.get('startDateTime')?.value;
  const end = group.get('endDateTime')?.value;

  if (start && end) {
    const startDate = new Date(start);
    const endDate = new Date(end);

    if (endDate <= startDate) {
      group.get('endDateTime')?.setErrors({ endBeforeStart: true });
      return { endBeforeStart: true };
    }
  }

  // Clear endBeforeStart error if now valid
  const endCtrl = group.get('endDateTime');
  if (endCtrl?.hasError('endBeforeStart')) {
    const { endBeforeStart, ...remainingErrors } = endCtrl.errors || {};
    endCtrl.setErrors(Object.keys(remainingErrors).length > 0 ? remainingErrors : null);
  }

  return null;
};

@Component({
  selector: 'app-unloading-bay',
  templateUrl: './unloading-bay.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class UnloadingBayComponent implements OnInit {
  isEditMode = false;
  isViewMode = false;
  unloadingBayForm: FormGroup;
  searchForm: FormGroup;
  showExceptionFields = false;
  currentTransactionStatus: string = '';
  trailerList: any[] = [];
  usedBays: Set<string> = new Set();
  nextBayNumber: number = 1;

  // ── Table ──────────────────────────────────────────────────────────────────
  displayedColumns: string[] = [
    'srno',
    'bayNo',
    'startTime',
    'endTime',
    'declaredCount',
    'unloadedCount',
    'operatorName',
    'status',
    'actions',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataSource = new MatTableDataSource<any>();
  totalRows = 0;
  currentPage = 0;
  pageSize = 5;
  pageSizeOptions: number[] = [5, 10, 25, 100];

  // ── In-memory store for filtering/pagination ───────────────────────────────
  private allRecords: any[] = [];
  private filteredRecords: any[] = [];
  private editingId: string | null = null;

  constructor(
    private fb: FormBuilder,
    private cdRef: ChangeDetectorRef,
    public datePipe: DatePipe,
    private unloadingBayService: UnloadingBayService,
    private sharedUtils: SharedUtilsService,
    private bookingService: TransporterBookingService,
    private authService: AuthService,
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadUnloadingBayData();
    this.loadTrailers();
    this.setupSearchListener();
    this.authService.pageTitle$.subscribe(admin => {
      this.unloadingBayForm.get('supervisorName')?.setValue(`${admin} Operator`);
    });


    // Mirror reference: re-run end-after-start validator on every form change
    this.unloadingBayForm.valueChanges
      .pipe(debounceTime(300))
      .subscribe(() => {
        const errors = endAfterStartValidator(this.unloadingBayForm);
        this.unloadingBayForm.setErrors(errors);
        const endCtrl = this.unloadingBayForm.get('endDateTime');
        if (errors?.['endBeforeStart']) {
          endCtrl?.setErrors({ endBeforeStart: true });
        } else if (endCtrl?.hasError('endBeforeStart')) {
          const { endBeforeStart, ...rest } = endCtrl.errors || {};
          endCtrl.setErrors(Object.keys(rest).length > 0 ? rest : null);
        }
      });
  }

  private initForms() {
    this.unloadingBayForm = this.fb.group(
      {
        bayNo: [{ value: '', disabled: true }],
        trailerNo: ['', [Validators.required]],
        startDateTime: [null, Validators.required],
        endDateTime: [null, Validators.required],
        declaredCount: [{ value: '', disabled: true }],
        unloadedCount: ['', [Validators.required, Validators.min(1)]],
        operatorName: [{ value: '', disabled: true }],
        supervisorName: [{ value: '', disabled: true }],
        remarks: [''],
      },
      { validators: endAfterStartValidator }
    );

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
    });

    this.showExceptionFields = false;
  }

  get f() {
    return this.unloadingBayForm.controls;
  }

  private calculateNextBay() {
    let num = 1;
    while (true) {
      const bayName = `Bay${num}`;
      if (!this.usedBays.has(bayName)) {
        this.nextBayNumber = num;
        break;
      }
      num++;
    }
  }

  private loadTrailers() {
    this.unloadingBayService.getActiveTrailers().subscribe(trailers => {
      this.trailerList = (trailers || []).sort((a, b) =>
        a.id?.localeCompare(b.id) || 0
      );
    });
  }

  async openTrailerPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Trailer',
      data: this.trailerList,
      displayFields: ['trailerNo', 'transporterName'],
      columnHeaders: {
        trailerNo: 'Trailer Number',
        transporterName: 'Transporter'
      },
      valueField: 'trailerNo',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.unloadingBayForm.get('trailerNo')?.setValue(selected.trailerNo);
      this.unloadingBayForm.get('declaredCount')?.setValue(Array.isArray(selected.cities) ? selected.cities.length : 0,);
      this.unloadingBayForm.get('operatorName')?.setValue(selected.driverName);
      this.unloadingBayForm.get('bayNo')?.setValue(`Bay${this.nextBayNumber}`);
    }
  }

  clearTrailerNo() {
    this.unloadingBayForm.get('trailerNo')?.setValue('');
    this.unloadingBayForm.get('declaredCount')?.setValue('');
    this.unloadingBayForm.get('operatorName')?.setValue('');
  }


  // ── Firebase Load ──────────────────────────────────────────────────────────
  loadUnloadingBayData() {
    this.unloadingBayService.getUnloadingBayList().subscribe((data: any[]) => {
      this.allRecords = data.map(item => ({
        ...item,
        startDateTime: item.startDateTime?.toDate ? item.startDateTime.toDate() : new Date(item.startDateTime),
        endDateTime: item.endDateTime?.toDate ? item.endDateTime.toDate() : new Date(item.endDateTime),
      }));

      this.usedBays.clear();
      this.allRecords.forEach(record => {
        if (record.bayNo && (record.status === 'Started' || record.status === 'In Progress')) {
          this.usedBays.add(record.bayNo);
        }
      });

      this.calculateNextBay();

      this.refreshTableFromMemory();
    });
  }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  saveUnloadingBay(): void {
    this.unloadingBayForm.get('declaredCount')?.enable();
    this.unloadingBayForm.get('operatorName')?.enable();
    this.unloadingBayForm.get('bayNo')?.enable();
    this.unloadingBayForm.get('supervisorName')?.enable();
    this.unloadingBayForm.markAllAsTouched();

    if (this.unloadingBayForm.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Please fill all required fields correctly.',
        confirmButtonText: 'OK',
        position: 'top',
      });
      return;
    }

    const fv = this.unloadingBayForm.value;

    const record = {
      trailerNo: fv.trailerNo,
      bayNo: fv.bayNo,
      startDateTime: fv.startDateTime,
      endDateTime: fv.endDateTime,
      declaredCount: Number(fv.declaredCount),
      unloadedCount: Number(fv.unloadedCount),
      operatorName: fv.operatorName,
      supervisorName: fv.supervisorName || '',
      remarks: fv.remarks || '',
      status: 'Started',
    };

    const successMsg = 'Unloading Bay record saved successfully.';

    if (this.editingId !== null) {
      // UPDATE
      this.unloadingBayService.updateUnloadingBay(this.editingId, record)
        .then(() => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Updated',
            text: successMsg,
            allowOutsideClick: false,
          }).then((result) => {
            if (result.isConfirmed) {
              this.closeForm();
              this.unloadingBayForm.get('declaredCount')?.disable();
              this.unloadingBayForm.get('operatorName')?.disable();
              this.unloadingBayForm.get('bayNo')?.disable();
              this.unloadingBayForm.get('supervisorName')?.disable();
            }
          });
        })
        .catch(err => {
          Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update record.', position: 'top' });
          console.error(err);
        });
    } else {
      // CREATE
      this.unloadingBayService.addUnloadingBay(record)
        .then(() => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Saved',
            text: successMsg,
            allowOutsideClick: false,
          }).then((result) => {
            if (result.isConfirmed) {
              this.closeForm();
              this.unloadingBayForm.get('declaredCount')?.disable();
              this.unloadingBayForm.get('operatorName')?.disable();
              this.unloadingBayForm.get('bayNo')?.disable();
              this.unloadingBayForm.get('supervisorName')?.disable();
            }
          });
        })
        .catch(err => {
          Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save record.', position: 'top' });
          console.error(err);
        });
    }
  }

  editForm(element: any): void {
    this.isEditMode = true;
    this.editingId = element.id;
    this.currentTransactionStatus = element.status;

    this.unloadingBayForm.patchValue({
      trailerNo: element.trailerNo || '',
      bayNo: element.bayNo || '',
      startDateTime: element.startDateTime || null,
      endDateTime: element.endDateTime || null,
      declaredCount: element.declaredCount,
      unloadedCount: element.unloadedCount,
      operatorName: element.operatorName || '',
      supervisorName: element.supervisorName || '',
      remarks: element.remarks || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteForm(element: any): void {
    Swal.fire({
      title: 'Are you sure?',
      text: `Delete Bay No: ${element.bayNo}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!',
      position: 'top',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.unloadingBayService.deleteUnloadingBay(element.id)
          .then(() => {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Deleted',
              text: 'Record deleted successfully.',
              allowOutsideClick: false,
            });
          })
          .catch(err => {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete record.', position: 'top' });
            console.error(err);
          });
      }
    });
  }

  closeForm(): void {
    this.editingId = null;
    this.isEditMode = false;
    this.isViewMode = false;
    this.showExceptionFields = false;
    this.currentTransactionStatus = '';
    this.initForms();
    this.setupSearchListener();
  }

  refreshData(): void {
    this.loadUnloadingBayData();
  }

  // ── Search / Filter / Pagination ───────────────────────────────────────────
  setupSearchListener() {
    this.searchForm
      .get('searchQuery')
      ?.valueChanges.pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm
      .get('statusFilter')
      ?.valueChanges.pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  applyFilter() {
    this.currentPage = 0;
    this.refreshTableFromMemory();
  }

  clearSearch() {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchForm.get('statusFilter')?.setValue('');
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.refreshTableFromMemory();
  }

  private refreshTableFromMemory(): void {
    const query = (
      this.searchForm?.get('searchQuery')?.value || ''
    ).toLowerCase();
    const statusFilter = this.searchForm?.get('statusFilter')?.value || '';

    this.filteredRecords = this.allRecords.filter((r) => {
      const matchesQuery =
        !query ||
        r.bayNo?.toLowerCase().includes(query) ||
        r.operatorName?.toLowerCase().includes(query);

      const matchesStatus = !statusFilter || r.status === statusFilter;

      return matchesQuery && matchesStatus;
    });

    this.totalRows = this.filteredRecords.length;

    const start = this.currentPage * this.pageSize;
    const pageRecords = this.filteredRecords.slice(start, start + this.pageSize);

    this.dataSource = new MatTableDataSource(pageRecords);

    setTimeout(() => {
      if (this.paginator) {
        this.paginator.pageIndex = this.currentPage;
        this.paginator.length = this.totalRows;
      }
    });
  }

  // ── Status Helpers ─────────────────────────────────────────────────────────
  getStatusText(status: string): string {
    return status || '';
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Started':
        return 'status-draft';
      case 'In Progress':
        return 'status-amended';
      case 'Completed':
        return 'status-submitted';
      default:
        return '';
    }
  }

  getAlign(value: any): string {
    if (value === null || value === undefined || value === '') return 'text-center';
    if (!isNaN(Number(value))) return 'text-right';
    return 'text-left';
  }
}