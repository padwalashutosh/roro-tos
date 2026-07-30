import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { YardMasterService } from './yard-master.service';
import { YardDto } from 'src/app/interface/request/yardDto';
import { ConfigurationDataSetDto } from 'src/app/interface/request/configurationDataSetDto';

@Component({
  selector: 'app-yard-master',
  templateUrl: './yard-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class YardMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'yardCode',
    'yardName',
    'yardType',
    'totalCapacity',
    'vehicleType',
    'locationDescription',
    'isActive',
    'actions'
  ];

  dataSource = new MatTableDataSource<YardDto>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  yardForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedYardId: number | null = null;

  // Dropdown lists
  yardTypeList: any[] = [];
  vehicleTypeList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private sharedUtils: SharedUtilsService,
    private yardService: YardMasterService
  ) { }

  ngOnInit(): void {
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
    this.yardForm = this.fb.group({
      yardId: [null],
      yardCode: ['', [Validators.required, Validators.maxLength(20)]],
      yardName: ['', [Validators.required, Validators.maxLength(100)]],
      yardType: ['', Validators.required],
      yardTypeId: [null, Validators.required],
      vehicleType: ['', Validators.required],
      vehicleTypeId: [null, Validators.required],
      totalCapacity: ['', [Validators.required, Validators.min(1), Validators.pattern('^[0-9]+$')]],
      locationDescription: ['', Validators.maxLength(500)],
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

  loadDropdownData(): void {
    // Load Yard Types
    this.yardService.getYardTypeMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.yardTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading yard types:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading yard types',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });

    // Load Vehicle Types
    this.yardService.getVehicleTypeMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vehicleTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading vehicle types:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vehicle types',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openYardTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Yard Type',
      data: this.yardTypeList,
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
      this.yardForm.get('yardType').setValue(selected.code + ' - ' + selected.name);
      this.yardForm.get('yardTypeId').setValue(selected.configurationDataId);
    }
  }

  clearYardType() {
    this.yardForm.get('yardType').reset();
    this.yardForm.get('yardTypeId').reset();
  }

  async openVehicleTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vehicle Type',
      data: this.vehicleTypeList,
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
      this.yardForm.get('vehicleType').setValue(selected.code + ' - ' + selected.name);
      this.yardForm.get('vehicleTypeId').setValue(selected.configurationDataId);
    }
  }

  clearVehicleType() {
    this.yardForm.get('vehicleType').reset();
    this.yardForm.get('vehicleTypeId').reset();
  }

  loadData() {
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

    this.yardService.searchYards(request).subscribe({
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
        console.error('Error loading yard data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading yard data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

  saveYard(): void {
  if (this.yardForm.invalid) {
    this.yardForm.markAllAsTouched();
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

  const formValue = this.yardForm.value;

  const yardData = new YardDto();
  yardData.yardCode            = formValue.yardCode;
  yardData.yardName            = formValue.yardName;
  yardData.yardType            = { configurationDataId: formValue.yardTypeId } as ConfigurationDataSetDto;
  yardData.vehicleType         = { configurationDataId: formValue.vehicleTypeId } as ConfigurationDataSetDto;
  yardData.totalCapacity       = Number(formValue.totalCapacity);
  yardData.locationDescription = formValue.locationDescription || undefined;

  if (this.isEditMode && this.selectedYardId) {
    yardData.yardId   = this.selectedYardId;
    yardData.isActive = formValue.isActive;

    this.yardService.updateYard(yardData).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Yard updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update yard.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating yard', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.yardService.addYard(yardData).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Yard added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add yard.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding yard', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: any) {
    this.isEditMode = true;
    this.selectedYardId = element.yardId;

    this.yardForm.patchValue({
      yardId: element.yardId,
      yardCode: element.yardCode,
      yardName: element.yardName,
      yardType: element.yardType ? (element.yardType.code + ' - ' + element.yardType.name) : '',
      yardTypeId: element.yardType?.configurationDataId || null,
      vehicleType: element.vehicleType ? (element.vehicleType.code + ' - ' + element.vehicleType.name) : '',
      vehicleTypeId: element.vehicleType?.configurationDataId || null,
      totalCapacity: element.totalCapacity,
      locationDescription: element.locationDescription || '',
      isActive: element.isActive
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteYard(element: any) {
    const yardId = element.yardId;

    if (!yardId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Yard ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Yard?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.yardService.deleteYard(yardId).subscribe({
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
                text: response.message || 'Yard deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete yard.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting yard',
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
    this.yardForm.reset({
      yardId: null,
      yardCode: '',
      yardName: '',
      yardType: '',
      yardTypeId: null,
      vehicleType: '',
      vehicleTypeId: null,
      totalCapacity: '',
      locationDescription: '',
      isActive: true
    });
    
    this.yardForm.markAsUntouched();
    this.yardForm.markAsPristine();
    
    Object.keys(this.yardForm.controls).forEach(key => {
      const control = this.yardForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });
    
    this.isEditMode = false;
    this.selectedYardId = null;
  }
}