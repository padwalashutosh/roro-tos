import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { DatePipe } from '@angular/common';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { DriverMasterService } from 'src/app/services/driver-master.service';
import { DriverDto } from 'src/app/interface/request/driverDto';

const mobilePattern = /^[1-9]\d{9}$/;

@Component({
  selector: 'app-driver-master',
  templateUrl: './driver-master.component.html',
  encapsulation: ViewEncapsulation.None,
  providers: [DatePipe]
})
export class DriverMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'driverName',
    'licenseNumber',
    'mobileNo',
    'licenseExpiryDate',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  driverForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedDriverId: number | null = null;
  driverDto: DriverDto = new DriverDto();
  today = new Date();
  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private alignService: SmartAlignService,
    private driverService: DriverMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.applyFilter();
      });

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => {
        this.applyFilter();
      });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private initForms() {
    this.driverForm = this.fb.group({
      driverId: [null],
      driverName: ['', [Validators.required]],
      licenseNumber: ['', [Validators.required]],
      mobileNo: ['', [
        Validators.required,
        Validators.pattern(mobilePattern),
        Validators.maxLength(10)
      ]],
      licenseExpiry: ['', Validators.required],
      status: [true],
      remarks: ['']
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
  loadData() {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    request.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());

    // Convert status filter to boolean or null
    const statusValue = this.searchForm.get('statusFilter')?.value;
    if (statusValue !== '') {
      request.status = statusValue === 'true' ? true :
        statusValue === 'false' ? false : null;
    }

    this.driverService.getAllPaginationDriverTableData(request).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          // Response has dataList array and pageData object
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
        console.error('Error loading driver data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading driver data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

saveDriver() {
  if (this.driverForm.invalid) {
    this.driverForm.markAllAsTouched();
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

  const formValue = this.driverForm.value;

  const driverData = new DriverDto();
  driverData.driverName        = formValue.driverName;
  driverData.licenseNumber     = formValue.licenseNumber;
  driverData.mobileNumber      = formValue.mobileNo;
  driverData.licenseExpiryDate = formValue.licenseExpiry
    ? this.datePipe.transform(formValue.licenseExpiry, 'yyyy-MM-dd')
    : undefined;
  driverData.remarks = formValue.remarks || undefined;

  if (this.isEditMode && this.selectedDriverId) {
    driverData.driverId = this.selectedDriverId;
    driverData.isActive = formValue.status;

    this.driverService.updateDriver(driverData).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Driver updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update driver.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating driver', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.driverService.addDriver(driverData).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Driver added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add driver.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding driver', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: any) {
    this.isEditMode = true;
    this.selectedDriverId = element.driverId;

    // Format date for the datepicker
    let formattedDate = element.licenseExpiryDate;
    if (element.licenseExpiryDate && typeof element.licenseExpiryDate === 'string') {
      // Convert from yyyy-MM-dd to Date object for the datepicker
      const dateParts = element.licenseExpiryDate.split('-');
      if (dateParts.length === 3) {
        formattedDate = new Date(+dateParts[0], +dateParts[1] - 1, +dateParts[2]);
      }
    }

    this.driverForm.patchValue({
      driverId: element.driverId,
      driverName: element.driverName,
      licenseNumber: element.licenseNumber,
      mobileNo: element.mobileNumber, // Note: mobileNumber from backend becomes mobileNo in form
      licenseExpiry: formattedDate,
      status: element.isActive, // isActive from backend becomes status in form
      remarks: element.remarks
    });

    // If you want to store transporter info for later use
    if (element.transporter) {
      // You can store transporter info in a separate variable if needed
      console.log('Transporter info:', element.transporter);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteDriver(element: any) {
    const driverId = element.driverId;

    if (!driverId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Driver ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this driver?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.driverService.deleteDriver(driverId).subscribe({
          next: (response: any) => {
            const totalItemsAfterDelete = this.totalRows - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.pageSize) - 1;

            if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
              this.currentPage = lastPageIndex;
            } else if (totalItemsAfterDelete <= 0) {
              this.currentPage = 0;
            }

            if (response.status === "OK") {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: response.message || 'Driver deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete driver.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting driver',
              text: error.error?.message || error.message || 'An error occurred while deleting. Please try again.',
              position: 'top',
              allowOutsideClick: false
            });
          }
        });
      }
    });
  }

  applyFilter() {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch() {
    this.searchForm.patchValue({
      searchQuery: '',
      statusFilter: ''
    });
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  refreshData() {
    this.closeForm();
    this.clearSearch();
    this.loadData();
  }

  closeForm() {
    this.driverForm.reset();
    this.isEditMode = false;
    this.selectedDriverId = null;
  }
}