import { AfterViewInit, Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { CheckListMasterService } from 'src/app/services/check-list-master.service';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { CheckListDto } from 'src/app/interface/request/CheckListDto';

@Component({
  selector: 'app-check-list-master',
  templateUrl: './check-list-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class CheckListMasterComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = [
    'srno', 'checkListId', 'checkListName', 'checkpointType',
    'isDocRequired', 'sequenceId', 'checklistRemark', 'status', 'actions'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 5;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows = 0;

  isEditMode = false;
  checklistForm: FormGroup;
  searchForm: FormGroup;

  checkpointTypes: any[] = [];
  originalCheckListId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private checkListMasterService: CheckListMasterService,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.setupFormSubscriptions();
    this.loadCheckpointTypes();
    this.getAllChecklistData();
  }

  ngAfterViewInit(): void { }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  get f() { return this.checklistForm.controls; }

  // ─── Form Init ───────────────────────────────────────────────────────────────

  private initForms(): void {
    this.checklistForm = this.fb.group({
      checkListName:       ['', Validators.required],
      checkpointTypeName:  ['', Validators.required],  // display field (readonly)
      checkpointTypeId:    [null],                      // hidden — holds configurationDataId
      checkpointTypeCode:  [null],                      // hidden — holds code
      isDocRequired:       [null, Validators.required],
      checklistRemark:     [''],
      sequenceId:          [null, [Validators.required, Validators.pattern('^[0-9]+$')]],
      status:              [true],
    });

    this.searchForm = this.fb.group({
      searchQuery:  [''],
      statusFilter: ['']
    });
  }

  // ─── Search Subscriptions ────────────────────────────────────────────────────

  setupFormSubscriptions(): void {
    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  // ─── Load Checkpoint Types ────────────────────────────────────────────────────

  private loadCheckpointTypes(): void {
    this.checkListMasterService.getCheckpointTypes().subscribe({
      next: (response) => {
        if (response.status === 'OK' && response.data?.configurationDataSets) {
          this.checkpointTypes = response.data.configurationDataSets.filter(
            (x: any) => x.status && !x.isDeleted
          );
        }
      },
      error: (error) => {
        console.error('Error loading checkpoint types:', error);
      }
    });
  }

  // ─── Checkpoint Type Popup ────────────────────────────────────────────────────

  async openCheckpointTypePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Checkpoint Type',
      data: this.checkpointTypes,
      displayFields: ['name'],
      columnHeaders: {
        name: 'Checkpoint Type',
      },
      valueField: 'configurationDataId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.checklistForm.get('checkpointTypeName').setValue(selected.name);
      this.checklistForm.get('checkpointTypeId').setValue(selected.configurationDataId);
      this.checklistForm.get('checkpointTypeCode').setValue(selected.code);
    }
  }

  clearCheckpointType(): void {
    this.checklistForm.get('checkpointTypeName').reset();
    this.checklistForm.get('checkpointTypeId').reset();
    this.checklistForm.get('checkpointTypeCode').reset();
  }

  // ─── Numbers Only ─────────────────────────────────────────────────────────────

  allowOnlyNumbers(event: KeyboardEvent): void {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  // ─── Load Table Data ──────────────────────────────────────────────────────────

  getAllChecklistData(): void {
    const searchQuery = (this.searchForm.get('searchQuery')?.value || '').trim();
    const statusFilterValue = this.searchForm.get('statusFilter')?.value;

    const searchFilterDto: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    if (searchQuery) {
      searchFilterDto.query = searchQuery;
    }

    if (statusFilterValue !== '' && statusFilterValue !== null && statusFilterValue !== undefined) {
      searchFilterDto.status = statusFilterValue;
    }

    this.checkListMasterService.getChecklistByPagination(searchFilterDto).subscribe({
      next: (response) => {
        this.dataSource = new MatTableDataSource();
        if (response.status === 'OK') {
          this.dataSource = new MatTableDataSource(response.dataList);
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.pageData.totalElements;
            this.totalRows = response.pageData.totalElements;
          });
        } else {
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
          this.totalRows = 0;
        }
      },
      error: (error) => {
        Swal.fire({
          position: 'top', icon: 'error',
          title: 'Error loading checklist data', text: error.message, allowOutsideClick: false,
        });
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 0;
    this.getAllChecklistData();
  }

  clearSearch(): void {
    this.searchForm.reset({ searchQuery: '', statusFilter: '' });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.getAllChecklistData();
  }

  // ─── Form Actions ─────────────────────────────────────────────────────────────

  editForm(item: any): void {
    this.isEditMode = true;
    this.originalCheckListId = item.checkListId;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    const cpType = item.checkpointType;

    this.checklistForm.patchValue({
      checkListName:      item.checkListName       || '',
      checkpointTypeName: cpType?.name             || '',
      checkpointTypeId:   cpType?.configurationDataId || null,
      checkpointTypeCode: cpType?.code             || null,
      isDocRequired:      item.isDocRequired       ?? null,
      checklistRemark:    item.checklistRemark      || '',
      sequenceId:         item.sequenceId          || null,
      status:             item.active,
    });
  }

  resetFormAndState(): void {
    this.checklistForm.reset({
      checkListName:      '',
      checkpointTypeName: '',
      checkpointTypeId:   null,
      checkpointTypeCode: null,
      isDocRequired:      null,
      checklistRemark:    '',
      sequenceId:         null,
      status:             true,
    });

    this.checklistForm.markAsUntouched();
    this.checklistForm.markAsPristine();

    this.isEditMode = false;
    this.originalCheckListId = null;
  }

  closeForm(): void {
    this.resetFormAndState();
  }

  saveChecklist(): void {
    if (this.checklistForm.invalid) {
      this.checklistForm.markAllAsTouched();
      return;
    }

    // Build the CheckListDto — only configurationDataId for checkpointType
    const checkListDto = new CheckListDto();
    checkListDto.checkListName   = this.f['checkListName'].value;
    checkListDto.checkpointType  = { configurationDataId: this.f['checkpointTypeId'].value } as any;
    checkListDto.isDocRequired   = this.f['isDocRequired'].value;
    checkListDto.checklistRemark = this.f['checklistRemark'].value || '';
    checkListDto.sequenceId      = this.f['sequenceId'].value;
    checkListDto.isActive        = this.isEditMode ? this.f['status'].value : true;

    if (this.isEditMode) {
      checkListDto.checkListId = this.originalCheckListId;

      this.checkListMasterService.updateChecklist(checkListDto).subscribe({
        next: (data) => {
          if (data.status === 'OK') {
            Swal.fire({ position: 'top', icon: 'success', title: 'Success', text: data.message, allowOutsideClick: false })
              .then(result => { if (result.isConfirmed) { this.resetFormAndState(); this.getAllChecklistData(); } });
          } else {
            Swal.fire({ position: 'top', icon: 'error', title: 'Error', text: data.message, allowOutsideClick: false });
          }
        },
        error: (error) => {
          Swal.fire({ position: 'top', icon: 'error', title: 'Error updating checklist', text: error.message || 'An unexpected error occurred', allowOutsideClick: false });
        }
      });
    } else {
      this.checkListMasterService.addChecklist(checkListDto).subscribe({
        next: (data) => {
          if (data.status === 'CREATED' || data.status === 'OK') {
            Swal.fire({ position: 'top', icon: 'success', title: 'Success', text: data.message, allowOutsideClick: false })
              .then(result => { if (result.isConfirmed) { this.resetFormAndState(); this.getAllChecklistData(); } });
          } else {
            Swal.fire({ position: 'top', icon: 'error', title: 'Error', text: data.message, allowOutsideClick: false });
          }
        },
        error: (error) => {
          Swal.fire({ position: 'top', icon: 'error', title: 'Error adding checklist', text: error.message || 'An unexpected error occurred', allowOutsideClick: false });
        }
      });
    }
  }

  deleteChecklist(element: any): void {
    Swal.fire({
      title: 'Delete Checklist?',
      text: `Do you really want to delete: ${element.checkListName || 'this checklist'}?`,
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then(result => {
      if (result.isConfirmed) {
        this.checkListMasterService.deleteChecklist(element.checkListId).subscribe({
          next: (data) => {
            const totalItemsAfterDelete = this.paginator.length - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.paginator.pageSize) - 1;
            if (this.paginator.pageIndex > lastPageIndex) {
              this.currentPage = Math.max(0, lastPageIndex);
            }

            if (data.status === 'OK') {
              Swal.fire({ position: 'top', icon: 'success', title: 'Success', text: data.message, allowOutsideClick: false })
                .then(r => { if (r.isConfirmed) { this.getAllChecklistData(); } });
            } else {
              Swal.fire({ position: 'top', icon: 'error', title: 'Error', text: data.message, allowOutsideClick: false });
            }
          },
          error: (error) => {
            Swal.fire({ position: 'top', icon: 'error', title: 'Error deleting checklist', text: error.message || 'An unexpected error occurred', allowOutsideClick: false });
          }
        });
      }
    });
  }
}