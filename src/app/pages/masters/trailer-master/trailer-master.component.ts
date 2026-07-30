import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { TrailerMasterService } from 'src/app/services/trailer-master.service';
import { DatePipe } from '@angular/common';

// Custom validator for vehicle capacity (1–12)
function capacityRangeValidator(min: number, max: number): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = Number(control.value);
    if (control.value === null || control.value === '' || control.value === undefined) {
      return null;
    }
    if (isNaN(val)) return { invalidNumber: true };
    if (val < min) return { min: { min, actual: val } };
    if (val > max) return { max: { max, actual: val } };
    return null;
  };
}

@Component({
  selector: 'app-trailer-master',
  templateUrl: './trailer-master.component.html',
  encapsulation: ViewEncapsulation.None,
  providers: [DatePipe]
})
export class TrailerMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'trailerNumber',      // not 'trailerNumber'
    'transporter',
    'trailerType',
    'vehicleCapacity',
    'fasTagId',         // not 'fastagId'
    'gpsDeviceId',
    'isActive',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedTrailerId: number | null = null;

  trailerForm!: FormGroup;
  searchForm!: FormGroup;

  // Dropdown lists
  transporterList: any[] = [];
  trailerTypeList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private trailerService: TrailerMasterService
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadDropdownData();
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
    this.trailerForm = this.fb.group({
      trailerId: [null],
      trailerNumber: ['', [Validators.required]],
      transporter: ['', Validators.required],
      transporterId: [null, Validators.required],
      trailerType: ['', Validators.required],
      trailerTypeId: [null, Validators.required],
      vehicleCapacity: [null, [Validators.required, capacityRangeValidator(1, 12)]],
      fasTagId: ['', [Validators.required, Validators.minLength(16), Validators.maxLength(16), Validators.pattern('^[a-zA-Z0-9]*$')]],
      gpsDeviceId: [''],
      isActive: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  allowOnlyAlphanumeric(event: KeyboardEvent): boolean {
    const pattern = /^[a-zA-Z0-9]$/;
    if (!pattern.test(event.key)) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  loadDropdownData(): void {
    // Load Transporters
    this.trailerService.getAllTransporters().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.transporterList = res.dataList || [];
        }
      },
      error: (error) => {
        console.error('Error loading transporters:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading transporters',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });

    // Load Trailer Types
    this.trailerService.getTrailerTypeMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.trailerTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading trailer types:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading trailer types',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  loadData() {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    request.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());

    // Convert status filter to boolean or null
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

    this.trailerService.getAllPaginationTrailerTableData(request).subscribe({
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
        console.error('Error loading trailer data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading trailer data',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openTransporterPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Transporter',
      data: this.transporterList,
      displayFields: ['transporterCode', 'companyName'],
      columnHeaders: {
        transporterCode: 'Code',
        companyName: 'Company Name',
      },
      valueField: 'transporterId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.trailerForm.get('transporter').setValue(selected.transporterCode + ' - ' + selected.companyName);
      this.trailerForm.get('transporterId').setValue(selected.transporterId);
    }
  }

  clearTransporter() {
    this.trailerForm.get('transporter').reset();
    this.trailerForm.get('transporterId').reset();
  }

  async openTrailerTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Trailer Type',
      data: this.trailerTypeList,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'Code',
        name: 'Name',
      },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.trailerForm.get('trailerType').setValue(selected.code + ' - ' + selected.name);
      this.trailerForm.get('trailerTypeId').setValue(selected.configurationDataId);
    }
  }

  clearTrailerType() {
    this.trailerForm.get('trailerType').reset();
    this.trailerForm.get('trailerTypeId').reset();
  }

  saveTrailer() {
    if (this.trailerForm.invalid) {
      this.trailerForm.markAllAsTouched();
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

    const formValue = this.trailerForm.value;

    // Prepare the payload according to backend requirements
    const payload: any = {
      trailerNumber: formValue.trailerNumber,
      transporter: {
        transporterId: formValue.transporterId
      },
      trailerType: {
        configurationDataId: formValue.trailerTypeId
      },
      vehicleCapacity: formValue.vehicleCapacity,
      fasTagId: formValue.fasTagId || undefined,
      gpsDeviceId: formValue.gpsDeviceId || undefined,
    };

    // Add trailerId for update mode
    if (this.isEditMode && this.selectedTrailerId) {
      payload.trailerId = this.selectedTrailerId;
      payload.isActive = formValue.isActive;
    }

    if (this.isEditMode && this.selectedTrailerId) {
      // Update
      this.trailerService.updateTrailer(payload).subscribe({
        next: (response) => {
          if (response.status === "OK") {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'Trailer updated successfully!',
              allowOutsideClick: false,
            }).then(() => {
              this.loadData();
              this.closeForm();
            });
          } else {
            Swal.fire({
              position: 'top',
              icon: 'error',
              title: 'Error',
              text: response.message || 'Failed to update trailer.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error updating trailer:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error updating trailer',
            text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
            position: 'top',
            allowOutsideClick: false
          });
        }
      });
    } else {
      // Add
      this.trailerService.addTrailer(payload).subscribe({
        next: (response) => {
          if (response.status === "CREATED") {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'Trailer added successfully!',
              allowOutsideClick: false,
            }).then(() => {
              this.loadData();
              this.closeForm();
            });
          } else {
            Swal.fire({
              position: 'top',
              icon: 'error',
              title: 'Error',
              text: response.message || 'Failed to add trailer.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error adding trailer:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error adding trailer',
            text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
            position: 'top',
            allowOutsideClick: false
          });
        }
      });
    }
  }

  editForm(element: any) {
    this.isEditMode = true;
    this.selectedTrailerId = element.trailerId;

    this.trailerForm.patchValue({
      trailerId: element.trailerId,
      trailerNumber: element.trailerNumber,
      transporter: element.transporter ? (element.transporter.transporterCode + ' - ' + element.transporter.companyName) : '',
      transporterId: element.transporter?.transporterId || null,
      trailerType: element.trailerType ? (element.trailerType.code + ' - ' + element.trailerType.name) : '',
      trailerTypeId: element.trailerType?.configurationDataId || null,
      vehicleCapacity: element.vehicleCapacity,
      fasTagId: element.fasTagId || '',
      gpsDeviceId: element.gpsDeviceId || '',
      isActive: element.isActive
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteTrailer(element: any) {
    const trailerId = element.trailerId;

    if (!trailerId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Trailer ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Trailer?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.trailerService.deleteTrailer(trailerId).subscribe({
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
                text: response.message || 'Trailer deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete trailer.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting trailer',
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
    this.trailerForm.reset({
      trailerId: null,
      trailerNumber: '',
      transporter: '',
      transporterId: null,
      trailerType: '',
      trailerTypeId: null,
      vehicleCapacity: null,
      fasTagId: '',
      gpsDeviceId: '',
      isActive: true
    });

    this.trailerForm.markAsUntouched();
    this.trailerForm.markAsPristine();

    Object.keys(this.trailerForm.controls).forEach(key => {
      const control = this.trailerForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });

    this.isEditMode = false;
    this.selectedTrailerId = null;
  }
}