import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { DamageTypeMasterService } from 'src/app/services/damage-type-master.service';
import { DamageTypesDto } from 'src/app/interface/request/damageTypesDto'; // Import your DTO

@Component({
  selector: 'app-damage-type-master',
  templateUrl: './damage-type-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class DamageTypeMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'damageCode',
    'damageDescription',
    'severityLevel',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  damageForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedDamageTypeId: number | null = null;

  severityLevels = [1, 2, 3, 4, 5];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private damageService: DamageTypeMasterService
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
    this.damageForm = this.fb.group({
      damageTypeId: [null],
      damageCode: ['', [Validators.required, Validators.maxLength(20)]],
      damageDescription: ['', [Validators.required, Validators.maxLength(200)]],
      severityLevel: ['', [Validators.required]],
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

    this.damageService.searchDamageTypes(request).subscribe({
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
        console.error('Error loading damage type data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading damage type data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

saveDamageType() {
  if (this.damageForm.invalid) {
    this.damageForm.markAllAsTouched();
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

  const formValue = this.damageForm.value;

  const damageData = new DamageTypesDto();
  damageData.damageCode        = formValue.damageCode;
  damageData.damageDescription = formValue.damageDescription;
  damageData.severityLevel     = Number(formValue.severityLevel);
  damageData.isActive          = this.isEditMode ? formValue.isActive : true;

  if (this.isEditMode && this.selectedDamageTypeId) {
    damageData.damageTypeId = this.selectedDamageTypeId;

    this.damageService.updateDamageType(damageData).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Damage type updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update damage type.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating damage type', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.damageService.addDamageType(damageData).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Damage type added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add damage type.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding damage type', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: any) {
    this.isEditMode = true;
    this.selectedDamageTypeId = element.damageTypeId;

    this.damageForm.patchValue({
      damageTypeId: element.damageTypeId,
      damageCode: element.damageCode,
      damageDescription: element.damageDescription,
      severityLevel: element.severityLevel,
      isActive: element.isActive
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteDamageType(element: any) {
    const damageTypeId = element.damageTypeId;

    if (!damageTypeId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Damage Type ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Damage Type?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.damageService.deleteDamageType(damageTypeId).subscribe({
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
                text: response.message || 'Damage type deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete damage type.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting damage type',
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
    this.damageForm.reset({
      damageTypeId: null,
      damageCode: '',
      damageDescription: '',
      severityLevel: '',
      isActive: true
    });
    
    this.damageForm.markAsUntouched();
    this.damageForm.markAsPristine();
    
    Object.keys(this.damageForm.controls).forEach(key => {
      const control = this.damageForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });
    
    this.isEditMode = false;
    this.selectedDamageTypeId = null;
  }
}