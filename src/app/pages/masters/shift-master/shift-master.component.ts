import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { ShiftMasterService } from 'src/app/services/shift-master.service';
import { ShiftDto } from 'src/app/interface/request/shiftDto';

@Component({
  selector: 'app-shift-master',
  templateUrl: './shift-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class ShiftMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'shiftCode',
    'shiftName',
    'startTime',
    'endTime',
    'isActive',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedShiftId: number | null = null;

  shiftForm!: FormGroup;
  searchForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private shiftService: ShiftMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private initForms(): void {
    this.shiftForm = this.fb.group({
      shiftId: [null],
      shiftCode: ['', [Validators.required]],
      shiftName: ['', [Validators.required]],
      startTime: [null, Validators.required],
      endTime: [null, Validators.required],
      isActive: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  /**
   * Ensures time string always has seconds: "09:00" → "09:00:00"
   */
  private normalizeTime(timeStr: string | null | undefined): string | null {
    if (!timeStr) return null;
    const parts = timeStr.split(':');
    if (parts.length === 2) return `${timeStr}:00`;
    return timeStr;
  }

  loadData(): void {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    request.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());

    const statusValue = this.searchForm.get('statusFilter')?.value;
    if (statusValue !== '' && statusValue !== undefined && statusValue !== null) {
      if (typeof statusValue === 'boolean') {
        request.status = statusValue;
      } else if (typeof statusValue === 'string') {
        request.status = statusValue === 'true' ? true :
          statusValue === 'false' ? false : null;
      }
    } else {
      request.status = null;
    }

    this.shiftService.getAllPaginationShiftTableData(request).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.dataSource.data = response.dataList || [];
          this.totalRows = response.pageData?.totalElements || 0;
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.pageData?.totalElements || 0;
          });
        } else {
          this.dataSource.data = [];
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
        }
      },
      error: (error) => {
        console.error('Error loading shift data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading shift data',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

 saveShift(): void {
  if (this.shiftForm.invalid) {
    this.shiftForm.markAllAsTouched();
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

  const formValue = this.shiftForm.getRawValue();

  const payload = new ShiftDto();
  payload.shiftCode  = formValue.shiftCode;
  payload.shiftName  = formValue.shiftName;
  payload.startTime  = this.normalizeTime(formValue.startTime);
  payload.endTime    = this.normalizeTime(formValue.endTime);

  if (this.isEditMode && this.selectedShiftId) {
    payload.shiftId  = this.selectedShiftId;
    payload.isActive = formValue.isActive;

    this.shiftService.updateShift(payload).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Shift updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update shift.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating shift', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.shiftService.addShift(payload).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Shift added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add shift.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding shift', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: any): void {
    this.isEditMode = true;
    this.selectedShiftId = element.shiftId;

    // API returns "09:00:00" — type="time" input accepts this directly
    this.shiftForm.patchValue({
      shiftId: element.shiftId,
      shiftCode: element.shiftCode,
      shiftName: element.shiftName,
      startTime: element.startTime || null,
      endTime: element.endTime || null,
      isActive: element.isActive
    });

    this.shiftForm.get('shiftCode')?.disable();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteShift(element: any): void {
    const shiftId = element.shiftId;

    if (!shiftId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Shift ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Shift?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.shiftService.deleteShift(shiftId).subscribe({
          next: (response: any) => {
            const totalItemsAfterDelete = this.totalRows - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.pageSize) - 1;

            if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
              this.currentPage = lastPageIndex;
            } else if (totalItemsAfterDelete <= 0) {
              this.currentPage = 0;
            }

            if (response.status === 'OK') {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: response.message || 'Shift deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete shift.',
                position: 'top',
                allowOutsideClick: false,
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting shift',
              text: error.error?.message || error.message || 'An error occurred while deleting. Please try again.',
              position: 'top',
              allowOutsideClick: false,
            });
          }
        });
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({
      searchQuery: '',
      statusFilter: ''
    });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  refreshData(): void {
    this.closeForm();
    this.clearSearch();
    this.loadData();
  }

  closeForm(): void {
    this.shiftForm.reset({
      shiftId: null,
      shiftCode: '',
      shiftName: '',
      startTime: null,
      endTime: null,
      isActive: true
    });

    this.shiftForm.get('shiftCode')?.enable();

    this.shiftForm.markAsUntouched();
    this.shiftForm.markAsPristine();

    Object.keys(this.shiftForm.controls).forEach(key => {
      const control = this.shiftForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });

    this.isEditMode = false;
    this.selectedShiftId = null;
  }
}