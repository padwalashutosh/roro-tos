import { Component, OnInit, ViewChild, ViewEncapsulation, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import Swal from 'sweetalert2';
import { ExternalParkingService } from './external-parking.service';

@Component({
  selector: 'app-external-parking',
  templateUrl: './external-parking.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class ExternalParkingComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  isEditMode = false;

 displayedColumns: string[] = [
  'srno',
  'trailerNumber',
  'transporter',
  'totalNoOfVehicles',
  'driverName',
  'tripStatus',
  'createdOn',
  'actions'
];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  parkingForm!: FormGroup;
  searchForm!: FormGroup;

  trailerList: any[] = [];
  bayList: any[] = [];

  verificationTransactions: any[] = [];
  isLoadingVerification = false;

  private destroy$ = new Subject<void>();
  private selectedId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private parkingService: ExternalParkingService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadDropdowns();
    this.loadParkingData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ────────────────────────────────────────────────
  //  Forms
  // ────────────────────────────────────────────────

  private initForms(): void {
    this.parkingForm = this.fb.group({
      trailerDisplay: ['', Validators.required],
      trailerNumber: [null, Validators.required],
      bayDisplay: ['', Validators.required],
      bayId: [null, Validators.required],
      remark: [''],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
    });
  }

  // ────────────────────────────────────────────────
  //  Dropdowns
  // ────────────────────────────────────────────────

  private loadDropdowns(): void {
    this.parkingService.getTrailers().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.trailerList = res.dataList || [];
        }
      },
      error: (err) => console.error('Error loading trailers:', err)
    });

    this.parkingService.getBays().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.bayList = res.dataList || [];
        }
      },
      error: (err) => console.error('Error loading bays:', err)
    });
  }

  // ────────────────────────────────────────────────
  //  Popup Selectors
  // ────────────────────────────────────────────────

  async openTrailerPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Trailer',
      data: this.trailerList,
      displayFields: ['trailerNumber'],
      columnHeaders: {
        trailerNumber: 'Trailer No',
      },
      valueField: 'trailerId',
      width: 700,
      allowOutsideClick: false,
    });

    if (selected) {
      this.parkingForm.get('trailerDisplay')?.setValue(selected.trailerNumber);
      this.parkingForm.get('trailerNumber')?.setValue(selected.trailerNumber);
      this.loadVerificationDetails(selected.trailerNumber);
    }
  }

  private loadVerificationDetails(trailerNumber: string): void {
    this.verificationTransactions = [];
    this.isLoadingVerification = true;

    this.parkingService.getTrailerTripDetails(trailerNumber).subscribe({
      next: (res) => {
        this.isLoadingVerification = false;
        if (res.status === 'OK' && res.data) {
          // vehicles array has vin, make, model directly
          this.verificationTransactions = res.data.vehicles || [];
        }
      },
      error: (err) => {
        this.isLoadingVerification = false;
        console.error('Error loading trailer trip details:', err);
      }
    });
  }

  clearTrailer(): void {
    this.parkingForm.get('trailerDisplay')?.reset();
    this.parkingForm.get('trailerNumber')?.reset();
    this.verificationTransactions = [];
  }

  async openBayPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Bay',
      data: this.bayList,
      displayFields: ['bayType.name', 'locationDescription'],
      columnHeaders: {
        'bayType.name': 'Bay Type',
        locationDescription: 'Location'
      },
      valueField: 'bayId',
      width: 700,
      allowOutsideClick: false,
    });

    if (selected) {
      this.parkingForm.get('bayDisplay')?.setValue(
        `${selected.bayType?.name || ''} – ${selected.locationDescription || ''}`
      );
      this.parkingForm.get('bayId')?.setValue(selected.bayId);
    }
  }

  clearBay(): void {
    this.parkingForm.get('bayDisplay')?.reset();
    this.parkingForm.get('bayId')?.reset();
  }

  // ────────────────────────────────────────────────
  //  Load Table Data
  // ────────────────────────────────────────────────

 // external-parking.component.ts

loadParkingData(): void {
  const request: any = {
    page: this.currentPage,
    size: this.pageSize,
  };

  const q = this.searchForm.get('searchQuery')?.value?.trim();
  if (q) request.query = q;

  this.parkingService.searchParking(request).subscribe({
    next: (res) => {
      if (res.status === 'OK') {
        // New response: dataList contains objects with transpTripRegistrationsDto and vehicles
        this.dataSource.data = res.dataList || [];
        this.totalRows = res.pageData?.totalElements || 0;
        setTimeout(() => {
          if (this.paginator) {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = this.totalRows;
          }
        });
      } else {
        this.dataSource.data = [];
        this.totalRows = 0;
      }
    },
    error: (err) => console.error('Error loading parking data:', err)
  });
}

  // ────────────────────────────────────────────────
  //  Save / Update
  // ────────────────────────────────────────────────

  saveParking(): void {
    if (this.parkingForm.invalid) {
      this.parkingForm.markAllAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Missing Information',
        text: 'Please fill all required fields marked in red.',
        position: 'top',
        confirmButtonText: 'OK',
        allowOutsideClick: false,
      });
      return;
    }

    const formValue = this.parkingForm.getRawValue();

    const payload: any = {
      trailerNumber: formValue.trailerNumber,
      bayId: formValue.bayId,
      remark: formValue.remark || undefined,
    };

    const operation$ = this.isEditMode && this.selectedId
      ? this.parkingService.updateParking({ ...payload, id: this.selectedId })
      : this.parkingService.addParking(payload);

    operation$.subscribe({
      next: (res) => {
        const isOk = res.status === 'OK' || res.status === 'CREATED';
        if (isOk) {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Success',
            text: res.message || (this.isEditMode ? 'Updated successfully!' : 'Saved successfully!'),
            allowOutsideClick: false,
          }).then(() => {
            this.loadParkingData();
            this.closeForm();
          });
        } else {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error',
            text: res.message || 'Operation failed.',
            allowOutsideClick: false,
          });
        }
      },
      error: (err) => console.error('Save error:', err)
    });
  }

  // ────────────────────────────────────────────────
  //  Edit / Delete
  // ────────────────────────────────────────────────

editParking(element: any): void {
  this.isEditMode = true;
  const dto = element.transpTripRegistrationsDto;
  this.selectedId = dto?.transpTripId || null;

  const trailerNumber = dto?.trailer?.trailerNumber || '';

  // ✅ Read bay from bayMasterResponseDto
  const bay = element.bayMasterResponseDto;
  const bayDisplay = bay
    ? `${bay.bayType?.name || ''} – ${bay.locationDescription || ''}`
    : '';
  const bayId = bay?.bayId || null;

  this.parkingForm.patchValue({
    trailerDisplay: trailerNumber,
    trailerNumber: trailerNumber || null,
    bayDisplay: bayDisplay,
    bayId: bayId,
    remark: '',
  });

  if (trailerNumber) {
    this.loadVerificationDetails(trailerNumber);
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}
  deleteParking(element: any): void {
    const id = element.transpTripRegistrationsDto?.transpTripId;

    if (!id) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Record ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this record?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        const totalAfterDelete = this.totalRows - 1;
        const lastPage = Math.ceil(totalAfterDelete / this.pageSize) - 1;
        if (this.currentPage > lastPage && lastPage >= 0) {
          this.currentPage = lastPage;
        } else if (totalAfterDelete <= 0) {
          this.currentPage = 0;
        }

        this.parkingService.deleteParking(id).subscribe({
          next: (res) => {
            if (res.status === 'OK') {
              Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: res.message || 'Record deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadParkingData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: res.message || 'Failed to delete record.',
                allowOutsideClick: false,
              });
            }
          },
          error: (err) => console.error('Delete error:', err)
        });
      }
    });
  }

  // ────────────────────────────────────────────────
  //  Helpers
  // ────────────────────────────────────────────────

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  applyFilter(): void {
    this.currentPage = 0;
    this.loadParkingData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({ searchQuery: '' });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadParkingData();
  }

  closeForm(): void {
    this.parkingForm.reset({
      trailerDisplay: '',
      trailerNumber: null,
      bayDisplay: '',
      bayId: null,
      remark: '',
    });
    this.isEditMode = false;
    this.selectedId = null;
    this.verificationTransactions = [];
  }

  formatDateTime(dateStr: string): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleString('en-IN');
  }

  getTripStatusClass(code: string): string {
  switch (code) {
    case 'REGISTERED':  return 'status-registered';
    case 'IN_PROGRESS': return 'status-inprogress';
    case 'REJECTED':    return 'status-rejected';
    case 'COMPLETED':   return 'status-completed';
    default:            return 'status-registered';
  }
}
  
}