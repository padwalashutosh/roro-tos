import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { BayMasterService } from './bay-master.service';

@Component({
  selector: 'app-bay-master',
  templateUrl: './bay-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class BayMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'bayId',
    'bayType',
    'locationDescription',
    'isOccupied',
    'activeStatus',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedBayId: number | null = null;

  bayForm!: FormGroup;
  searchForm!: FormGroup;

  bayTypeList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private bayService: BayMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadBayTypes();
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

  private initForms() {
    this.bayForm = this.fb.group({
      bayId: [null],
      bayType: ['', Validators.required],
      bayTypeId: [null, Validators.required],
      locationDescription: ['', [Validators.required, Validators.maxLength(300)]],
      activeStatus: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  loadBayTypes(): void {
    this.bayService.getBayTypes().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.bayTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => {
        console.error('Error loading bay types:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading bay types',
          text: error.message,
          allowOutsideClick: false,
        });
      }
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

    this.bayService.getAllPaginationBayTableData(request).subscribe({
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
        console.error('Error loading bay data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading bay data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

  async openBayTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Bay Type',
      data: this.bayTypeList,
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
      this.bayForm.get('bayType')!.setValue(selected.code + ' - ' + selected.name);
      this.bayForm.get('bayTypeId')!.setValue(selected.configurationDataId);
    }
  }

  clearBayType() {
    this.bayForm.get('bayType')!.reset();
    this.bayForm.get('bayTypeId')!.reset();
  }

  saveBay() {
    if (this.bayForm.invalid) {
      this.bayForm.markAllAsTouched();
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

    const formValue = this.bayForm.value;

    const payload: any = {
      bayTypeId: formValue.bayTypeId,
      locationDescription: formValue.locationDescription,
      //activeStatus: formValue.activeStatus,
    };

    if (this.isEditMode && this.selectedBayId) {
      payload.bayId = this.selectedBayId;
      payload.activeStatus = formValue.activeStatus;

      this.bayService.updateBay(payload).subscribe({
        next: (response) => {
          if (response.status === 'OK') {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'Bay updated successfully!',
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
              text: response.message || 'Failed to update bay.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error updating bay:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error updating bay',
            text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
            position: 'top',
            allowOutsideClick: false
          });
        }
      });
    } else {
      this.bayService.addBay(payload).subscribe({
        next: (response) => {
          if (response.status === 'CREATED') {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'Bay added successfully!',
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
              text: response.message || 'Failed to add bay.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error adding bay:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error adding bay',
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
    this.selectedBayId = element.bayId;

    this.bayForm.patchValue({
      bayId: element.bayId,
      bayType: element.bayType ? (element.bayType.code + ' - ' + element.bayType.name) : '',
      bayTypeId: element.bayType?.configurationDataId || null,
      locationDescription: element.locationDescription,
      activeStatus: element.activeStatus
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteBay(element: any) {
    const bayId = element.bayId;

    if (!bayId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Bay ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Bay?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.bayService.deleteBay(bayId).subscribe({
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
                text: response.message || 'Bay deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete bay.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting bay',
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
    this.bayForm.reset({
      bayId: null,
      bayType: '',
      bayTypeId: null,
      locationDescription: '',
      activeStatus: true
    });

    this.bayForm.markAsUntouched();
    this.bayForm.markAsPristine();

    Object.keys(this.bayForm.controls).forEach(key => {
      const control = this.bayForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });

    this.isEditMode = false;
    this.selectedBayId = null;
  }
}