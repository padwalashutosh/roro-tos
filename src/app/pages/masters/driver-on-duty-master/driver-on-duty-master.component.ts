import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { DatePipe } from '@angular/common';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { DriverOnDutyMasterService } from 'src/app/services/driver-on-duty-master.service';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { DriverOnDutyDto } from 'src/app/interface/request/driverOnDutyDto';
import { ShiftDto } from 'src/app/interface/request/shiftDto';
import { User } from 'src/app/interface/user';
import { ConfigurationDataSetDto } from 'src/app/interface/request/configurationDataSetDto';

@Component({
  selector: 'app-driver-on-duty-master',
  templateUrl: './driver-on-duty-master.component.html',
  encapsulation: ViewEncapsulation.None,
  providers: [DatePipe]
})
export class DriverOnDutyMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'driverName',
    'shiftName',
    'movementCategory',
    'dutyDate',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  dutyForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedDutyId: number | null = null;

  // Dropdown lists
  shiftList: any[] = [];
  driverList: any[] = [];
  movementCategoryList: any[] = [];   // NEW

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private alignService: SmartAlignService,
    private dutyService: DriverOnDutyMasterService,
    private sharedUtils: SharedUtilsService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadDropdownData();
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());

      this.searchForm.get('movementCategoryFilter')?.valueChanges
  .pipe(distinctUntilChanged())
  .subscribe(() => this.applyFilter());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private initForms(): void {
    this.dutyForm = this.fb.group({
      driverOnDutyId: [null],
      dutyDate: ['', Validators.required],

      // Shift
      shift: ['', Validators.required],
      shiftId: [null],

      // Driver
      driver: ['', Validators.required],
      driverId: [null],

      // Movement Category (NEW)
      movementCategory: ['', Validators.required],
      movementCategoryObj: [null],   // stores the whole selected object

      status: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
      movementCategoryFilter: [''] 
    });
  }

  // ─── Dropdown Data ───────────────────────────────────────────────────────────

  loadDropdownData(): void {
    // Shifts
    this.dutyService.getAllShifts().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.shiftList = res.dataList || [];
        }
      },
      error: (error) => {
        console.error('Error loading shifts:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading shifts',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });

    // Drivers
    this.dutyService.getAllDrivers().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.driverList = res.dataList || [];
        }
      },
      error: (error) => {
        console.error('Error loading drivers:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading drivers',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });

    // Movement Categories (NEW)
    this.dutyService.getMovementCategories().subscribe({
      next: (res) => {
        if (res.status === 'OK' && res.data?.configurationDataSets) {
          this.movementCategoryList = res.data.configurationDataSets;
        } else {
          this.movementCategoryList = [];
        }
      },
      error: (error) => {
        console.error('Error loading movement categories:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading movement categories',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  // ─── Shift Popup ──────────────────────────────────────────────────────────────

  async openShiftPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Shift',
      data: this.shiftList,
      displayFields: ['shiftCode', 'shiftName', 'startTime', 'endTime'],
      columnHeaders: {
        shiftCode: 'Shift Code',
        shiftName: 'Shift Name',
        startTime: 'Start Time',
        endTime: 'End Time',
      },
      valueField: 'shiftId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.dutyForm.get('shift')?.setValue(selected.shiftCode + ' - ' + selected.shiftName);
      this.dutyForm.get('shiftId')?.setValue(selected.shiftId);
    }
  }

  clearShift(): void {
    this.dutyForm.get('shift')?.reset();
    this.dutyForm.get('shift')?.markAsTouched();
    this.dutyForm.get('shiftId')?.reset();
  }

  // ─── Driver Popup ─────────────────────────────────────────────────────────────

  async openDriverPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Driver',
      data: this.driverList,
      displayFields: ['userName', 'firstName', 'lastName', 'phoneNumber'],
      columnHeaders: {
        userName: 'Username',
        firstName: 'First Name',
        lastName: 'Last Name',
        phoneNumber: 'Phone',
      },
      valueField: 'id',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      const fullName = `${selected.firstName} ${selected.middleName ? selected.middleName + ' ' : ''}${selected.lastName}`.trim();
      this.dutyForm.get('driver')?.setValue(selected.userName + ' - ' + fullName);
      this.dutyForm.get('driverId')?.setValue(selected.id);
    }
  }

  clearDriver(): void {
    this.dutyForm.get('driver')?.reset();
    this.dutyForm.get('driver')?.markAsTouched();
    this.dutyForm.get('driverId')?.reset();
  }

  // ─── Movement Category Popup (NEW) ───────────────────────────────────────────

  async openMovementCategoryPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Movement Category',
      data: this.movementCategoryList,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'Code',
        name: 'Name'
      },
      valueField: 'configurationDataId',
      width: 700,
      allowOutsideClick: false,
    });

    if (selected) {
      this.dutyForm.get('movementCategory')?.setValue(`${selected.code} - ${selected.name}`);
      this.dutyForm.get('movementCategoryObj')?.setValue(selected);
    }
  }

  clearMovementCategory(): void {
    this.dutyForm.get('movementCategory')?.reset();
    this.dutyForm.get('movementCategory')?.markAsTouched();
    this.dutyForm.get('movementCategoryObj')?.reset();
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────────

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  // ─── Load Table Data ──────────────────────────────────────────────────────────

  loadData(): void {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    request.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());

    const statusValue = this.searchForm.get('statusFilter')?.value;
    if (statusValue !== '') {
      request.status = statusValue === 'true' ? true :
        statusValue === 'false' ? false : null;
    }

     const movementCategoryValue = this.searchForm.get('movementCategoryFilter')?.value;
  if (movementCategoryValue !== '' && movementCategoryValue !== null) {
    request.movementCategory = movementCategoryValue;  // configurationDataId (number)
  }


    this.dutyService.searchDriverOnDuty(request).subscribe({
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
        console.error('Error loading driver on duty data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

  // ─── Save / Update ────────────────────────────────────────────────────────────

saveDuty(): void {
  if (this.dutyForm.invalid) {
    this.dutyForm.markAllAsTouched();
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

  const formValue = this.dutyForm.value;

  const payload = new DriverOnDutyDto();
  payload.dutyDate         = formValue.dutyDate
    ? this.datePipe.transform(formValue.dutyDate, 'yyyy-MM-dd')
    : undefined;
  payload.shift            = { shiftId: formValue.shiftId } as ShiftDto;
  payload.driver           = { id: formValue.driverId } as User;
  payload.movementCategory = formValue.movementCategoryObj
    ? { configurationDataId: formValue.movementCategoryObj.configurationDataId } as ConfigurationDataSetDto
    : null;
  payload.isActive         = this.isEditMode ? formValue.status : true;

  if (this.isEditMode && this.selectedDutyId) {
    payload.driverOnDutyId = this.selectedDutyId;

    this.dutyService.updateDriverOnDuty(payload).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Driver On Duty updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating record', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.dutyService.addDriverOnDuty(payload).subscribe({
      next: (response) => {
        if (response.status === 'CREATED' || response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Driver On Duty added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding record', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  // ─── Edit ─────────────────────────────────────────────────────────────────────

  editForm(element: any): void {
    this.isEditMode = true;
    this.selectedDutyId = element.driverOnDutyId;

    // Parse duty date for datepicker
    let formattedDate = element.dutyDate;
    if (element.dutyDate && typeof element.dutyDate === 'string') {
      const parts = element.dutyDate.split('-');
      if (parts.length === 3) {
        formattedDate = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      }
    }

    // Build shift display label
    const shiftDisplay = element.shift
      ? `${element.shift.shiftCode} - ${element.shift.shiftName}`
      : '';

    // Build driver display label
    const d = element.driver;
    const driverFullName = d
      ? `${d.firstName || ''} ${d.middleName ? d.middleName + ' ' : ''}${d.lastName || ''}`.trim()
      : '';
    const driverDisplay = d ? `${d.userName} - ${driverFullName}` : '';

    // Build movement category display (NEW)
    const movementCategoryDisplay = element.movementCategory
      ? `${element.movementCategory.code} - ${element.movementCategory.name}`
      : '';

    this.dutyForm.patchValue({
      driverOnDutyId: element.driverOnDutyId,
      dutyDate: formattedDate,
      shift: shiftDisplay,
      shiftId: element.shift?.shiftId || null,
      driver: driverDisplay,
      driverId: element.driver?.id || null,
      movementCategory: movementCategoryDisplay,
      movementCategoryObj: element.movementCategory || null,
      status: element.isActive,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─── Delete ───────────────────────────────────────────────────────────────────

  deleteDuty(element: any): void {
    const id = element.driverOnDutyId;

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
      text: 'Do you want to delete this Driver On Duty record?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.dutyService.deleteDriverOnDuty(id).subscribe({
          next: (response: any) => {
            const totalAfterDelete = this.totalRows - 1;
            const lastPageIndex = Math.ceil(totalAfterDelete / this.pageSize) - 1;

            if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
              this.currentPage = lastPageIndex;
            } else if (totalAfterDelete <= 0) {
              this.currentPage = 0;
            }

            if (response.status === 'OK') {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: response.message || 'Record deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete record.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting record',
              text: error.error?.message || error.message || 'An error occurred while deleting.',
              position: 'top',
              allowOutsideClick: false
            });
          }
        });
      }
    });
  }

  // ─── Filter / Pagination ──────────────────────────────────────────────────────

  applyFilter(): void {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({ searchQuery: '', statusFilter: '' ,movementCategoryFilter: ''});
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

  // ─── Close / Reset Form ───────────────────────────────────────────────────────

  closeForm(): void {
    this.dutyForm.reset();
    this.isEditMode = false;
    this.selectedDutyId = null;
  }
}