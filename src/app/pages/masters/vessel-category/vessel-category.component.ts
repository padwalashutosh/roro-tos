import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { VesselCategoryService } from 'src/app/services/vessel-category.service';
import { DatePipe } from '@angular/common';
import { VesselCategoryDto } from 'src/app/interface/request/vesselCategoryDto';
import { ConfigurationDataSetDto } from 'src/app/interface/request/configurationDataSetDto';

@Component({
  selector: 'app-vessel-category',
  templateUrl: './vessel-category.component.html',
  encapsulation: ViewEncapsulation.None,
  providers: [DatePipe]
})
export class VesselCategoryComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'categoryCode',
    'categoryName',
    'vesselPrefix',
    'vesselType',
    'remarks',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedVesselCategoryId: number | null = null;

  vesselCategoryForm!: FormGroup;
  searchForm!: FormGroup;

  vesselPrefixList: any[] = [];
  vesselTypeList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private vesselCategoryService: VesselCategoryService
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
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private initForms(): void {
    this.vesselCategoryForm = this.fb.group({
      vesselCategoryId: [null],
      categoryCode: ['', [Validators.required]],
      categoryName: ['', [Validators.required]],
      vesselPrefix: ['', Validators.required],
      vesselPrefixId: [null, Validators.required],
      vesselType: ['', Validators.required],
      vesselTypeId: [null, Validators.required],
      remarks: [''],
      status: [true]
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
    // Load Vessel Prefix
    this.vesselCategoryService.getVesselPrefixMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselPrefixList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading vessel prefix:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessel prefix',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });

    // Load Vessel Type
    this.vesselCategoryService.getVesselTypeMaster().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading vessel types:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessel types',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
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

    this.vesselCategoryService.getAllPaginationVesselCategoryData(request).subscribe({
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
        console.error('Error loading vessel category data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessel category data',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openVesselPrefixPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel Prefix',
      data: this.vesselPrefixList,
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
      this.vesselCategoryForm.get('vesselPrefix')?.setValue(selected.code + ' - ' + selected.name);
      this.vesselCategoryForm.get('vesselPrefixId')?.setValue(selected.configurationDataId);
    }
  }

  clearVesselPrefix(): void {
    this.vesselCategoryForm.get('vesselPrefix')?.reset();
    this.vesselCategoryForm.get('vesselPrefixId')?.reset();
  }

  async openVesselTypePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel Type',
      data: this.vesselTypeList,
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
      this.vesselCategoryForm.get('vesselType')?.setValue(selected.code + ' - ' + selected.name);
      this.vesselCategoryForm.get('vesselTypeId')?.setValue(selected.configurationDataId);
    }
  }

  clearVesselType(): void {
    this.vesselCategoryForm.get('vesselType')?.reset();
    this.vesselCategoryForm.get('vesselTypeId')?.reset();
  }

  saveVesselCategory(): void {
  if (this.vesselCategoryForm.invalid) {
    this.vesselCategoryForm.markAllAsTouched();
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

  const formValue = this.vesselCategoryForm.value;

  const payload = new VesselCategoryDto();
  payload.categoryCode  = formValue.categoryCode;
  payload.categoryName  = formValue.categoryName;
  payload.vesselPrefix  = { configurationDataId: formValue.vesselPrefixId } as ConfigurationDataSetDto;
  payload.vesselType    = { configurationDataId: formValue.vesselTypeId } as ConfigurationDataSetDto;
  payload.remarks       = formValue.remarks || undefined;

  if (this.isEditMode && this.selectedVesselCategoryId) {
    payload.vesselCategoryId = this.selectedVesselCategoryId;
    payload.status           = formValue.status;

    this.vesselCategoryService.updateVesselCategory(payload).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Vessel Category updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update vessel category.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating vessel category', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.vesselCategoryService.addVesselCategory(payload).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Vessel Category added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add vessel category.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding vessel category', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: any): void {
    this.isEditMode = true;
    this.selectedVesselCategoryId = element.vesselCategoryId;

    this.vesselCategoryForm.patchValue({
      vesselCategoryId: element.vesselCategoryId,
      categoryCode: element.categoryCode,
      categoryName: element.categoryName,
      vesselPrefix: element.vesselPrefix ? (element.vesselPrefix.code + ' - ' + element.vesselPrefix.name) : '',
      vesselPrefixId: element.vesselPrefix?.configurationDataId || null,
      vesselType: element.vesselType ? (element.vesselType.code + ' - ' + element.vesselType.name) : '',
      vesselTypeId: element.vesselType?.configurationDataId || null,
      remarks: element.remarks || '',
      status: element.status
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteVesselCategory(element: any): void {
    const vesselCategoryId = element.vesselCategoryId;

    if (!vesselCategoryId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Vessel Category ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Vessel Category?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.vesselCategoryService.deleteVesselCategory(vesselCategoryId).subscribe({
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
                text: response.message || 'Vessel Category deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete vessel category.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting vessel category',
              text: error.error?.message || error.message || 'An error occurred while deleting. Please try again.',
              position: 'top',
              allowOutsideClick: false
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
    this.vesselCategoryForm.reset({
      vesselCategoryId: null,
      categoryCode: '',
      categoryName: '',
      vesselPrefix: '',
      vesselPrefixId: null,
      vesselType: '',
      vesselTypeId: null,
      remarks: '',
      status: true
    });

    this.vesselCategoryForm.markAsUntouched();
    this.vesselCategoryForm.markAsPristine();

    Object.keys(this.vesselCategoryForm.controls).forEach(key => {
      const control = this.vesselCategoryForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });

    this.isEditMode = false;
    this.selectedVesselCategoryId = null;
  }
}