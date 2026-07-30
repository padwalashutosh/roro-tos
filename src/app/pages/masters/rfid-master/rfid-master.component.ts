import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { RfidMasterService } from './rfid-master.service';

@Component({
  selector: 'app-rfid-master',
  templateUrl: './rfid-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class RfidMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'tagId',
    'tagType',
    'tagStatus',
    'assignedVin',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  rfidMasterForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedTagId: number | null = null;

  // Dropdown lists
  tagTypeList: any[] = [];
  tagStatusList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private sharedUtils: SharedUtilsService,
    private rfidService: RfidMasterService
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
    this.rfidMasterForm = this.fb.group({
      tagMasterId: [null],
      tagId: ['', [Validators.required, Validators.pattern('^[a-zA-Z0-9-]+$')]],
      tagType: ['', Validators.required],
      tagTypeId: [null, Validators.required],
      //tagStatus: ['', Validators.required],
      //tagStatusId: [null, Validators.required],
      //assignedVin: [''],
      isActive: [true]
    });

    // Watch for tagStatus changes to validate assignedVin
    this.rfidMasterForm.get('tagStatus')?.valueChanges.subscribe(status => {
      const vinControl = this.rfidMasterForm.get('assignedVin');
      const selectedStatus = this.tagStatusList.find(s => s.name === status);

      if (selectedStatus?.name === 'Assigned') {
        vinControl?.setValidators([Validators.required, Validators.minLength(17), Validators.maxLength(17)]);
      } else {
        vinControl?.clearValidators();
        if (!this.isEditMode) {
          vinControl?.setValue('');
        }
      }
      vinControl?.updateValueAndValidity();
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
    // Load Tag Types
    this.rfidService.getTagTypeMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.tagTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading tag types:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading tag types',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });

    // Load Tag Statuses
    this.rfidService.getTagStatusMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.tagStatusList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading tag statuses:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading tag statuses',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openTagTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Tag Type',
      data: this.tagTypeList,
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
      this.rfidMasterForm.get('tagType').setValue(selected.code + ' - ' + selected.name);
      this.rfidMasterForm.get('tagTypeId').setValue(selected.configurationDataId);
    }
  }

  clearTagType() {
    this.rfidMasterForm.get('tagType').reset();
    this.rfidMasterForm.get('tagTypeId').reset();
  }

  async openTagStatusPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Tag Status',
      data: this.tagStatusList,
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
      this.rfidMasterForm.get('tagStatus').setValue(selected.code + ' - ' + selected.name);
      this.rfidMasterForm.get('tagStatusId').setValue(selected.configurationDataId);
      
      // Trigger validation for assignedVin based on selected status
      if (selected.name === 'Assigned') {
        this.rfidMasterForm.get('assignedVin')?.setValidators([Validators.required, Validators.minLength(17), Validators.maxLength(17)]);
      } else {
        this.rfidMasterForm.get('assignedVin')?.clearValidators();
        this.rfidMasterForm.get('assignedVin')?.setValue('');
      }
      this.rfidMasterForm.get('assignedVin')?.updateValueAndValidity();
    }
  }

  clearTagStatus() {
    this.rfidMasterForm.get('tagStatus').reset();
    this.rfidMasterForm.get('tagStatusId').reset();
    this.rfidMasterForm.get('assignedVin')?.clearValidators();
    this.rfidMasterForm.get('assignedVin')?.setValue('');
    this.rfidMasterForm.get('assignedVin')?.updateValueAndValidity();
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

    this.rfidService.searchRfidTags(request).subscribe({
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
        console.error('Error loading RFID tag data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading data',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  saveRfidMaster() {
    if (this.rfidMasterForm.invalid) {
      this.rfidMasterForm.markAllAsTouched();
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

    const formValue = this.rfidMasterForm.value;
    
    // Prepare the payload according to backend requirements
    const tagData: any = {
      tagId: formValue.tagId,
      tagTypeId: formValue.tagTypeId,
      tagStatusId: formValue.tagStatusId,
      assignedVin: formValue.assignedVin || undefined,
    };

    if (this.isEditMode && this.selectedTagId) {
      tagData.tagMasterId = this.selectedTagId;
      tagData.isActive = formValue.isActive;
    }

    if (this.isEditMode && this.selectedTagId) {
      this.rfidService.updateRfidTag(tagData).subscribe({
        next: (response) => {
          if (response.status === "OK") {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'RFID Tag updated successfully!',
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
              text: response.message || 'Failed to update RFID tag.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error updating RFID tag:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error updating',
            text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
            position: 'top',
            allowOutsideClick: false
          });
        }
      });
    } else {
      this.rfidService.addRfidTag(tagData).subscribe({
        next: (response) => {
          if (response.status === "CREATED") {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'RFID Tag added successfully!',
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
              text: response.message || 'Failed to add RFID tag.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error adding RFID tag:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error adding',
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
    this.selectedTagId = element.tagMasterId;

    this.rfidMasterForm.patchValue({
      tagMasterId: element.tagMasterId,
      tagId: element.tagId,
      tagType: element.tagType ? (element.tagType.code + ' - ' + element.tagType.name) : '',
      tagTypeId: element.tagType?.configurationDataId || null,
      tagStatus: element.tagStatus ? (element.tagStatus.code + ' - ' + element.tagStatus.name) : '',
      tagStatusId: element.tagStatus?.configurationDataId || null,
      assignedVin: element.assignedVin || '',
      isActive: element.isActive
    });

    // Trigger validation for assignedVin based on status
    if (element.tagStatus?.name === 'Assigned') {
      this.rfidMasterForm.get('assignedVin')?.setValidators([Validators.required, Validators.minLength(17), Validators.maxLength(17)]);
    } else {
      this.rfidMasterForm.get('assignedVin')?.clearValidators();
    }
    this.rfidMasterForm.get('assignedVin')?.updateValueAndValidity();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteRfidMaster(element: any) {
    const tagId = element.tagMasterId;

    if (!tagId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Tag ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Tag?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.rfidService.deleteRfidTag(tagId).subscribe({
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
                text: response.message || 'RFID Tag deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete RFID tag.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting',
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
    this.rfidMasterForm.reset({
      tagMasterId: null,
      tagId: '',
      tagType: '',
      tagTypeId: null,
      tagStatus: '',
      tagStatusId: null,
      assignedVin: '',
      isActive: true
    });
    
    this.rfidMasterForm.markAsUntouched();
    this.rfidMasterForm.markAsPristine();
    
    Object.keys(this.rfidMasterForm.controls).forEach(key => {
      const control = this.rfidMasterForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });
    
    this.isEditMode = false;
    this.selectedTagId = null;
  }
}