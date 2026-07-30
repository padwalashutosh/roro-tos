import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable, startWith, map, debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { MatTableDataSource } from '@angular/material/table';
import { SearchFilter } from 'src/app/interface/request/searchFilter';
import { CargoMasterService } from 'src/app/services/cargo-master.service';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-cargo-master',
  templateUrl: './cargo-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class CargoMasterComponent implements OnInit {
  displayedColumns: string[] = ['srno', 'materialCode', 'materialName', 'materialCategory', 'hsnCode', 'materialTypeName', 'uom', 'status', 'actions'];
  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;
  pageSize = 5;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows = 0;
  isEditMode = false;
  uomList: any[] = [];
  searchFilterDto: SearchFilter = new SearchFilter();
  materialForm!: FormGroup;
  searchForm!: FormGroup;

  materialCategories: any[] = [];
  materialTypes: any[] = [];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private cargoMasterService: CargoMasterService,
    private sharedUtils: SharedUtilsService
    , private alignService: SmartAlignService
  ) { }

  ngOnInit() {
    this.initForms();
    this.fetchMaterialData();
    this.loadDropdownData();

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

  private initForms() {
    this.materialForm = this.fb.group({
      materialId: [0],
      materialCode: ['', [Validators.required]],
      materialName: ['', Validators.required],
      materialCategory: ['', Validators.required],
      materialCategory_Id: [null],
      hsnCode: ['', [Validators.required]],
      materialTypeName: ['', Validators.required],
      materialType_Id: [null],
      uom: ['', Validators.required],
      uom_Id: [null],
      status: [''],
      remarks: ['']
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }


  loadDropdownData(): void {
    this.cargoMasterService.getMaterialCategories().subscribe({
      next: (res) => {
        this.materialCategories = res.data.configurationDataSets || [];
      },
    });

    this.cargoMasterService.getMaterialType().subscribe({
      next: (res) => {
        this.materialTypes = res.data.configurationDataSets || [];
      },
    });

    this.cargoMasterService.getAllUOMs().subscribe({
      next: (res) => {
        this.uomList = res.data.configurationDataSets || [];
      },
    });
  }

  async openMaterialCategoryPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Material Category',
      data: this.materialCategories,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'Category Code',
        name: 'Category Name',
      },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.materialForm.get('materialCategory').setValue(selected.name);
      this.materialForm.get('materialCategory_Id').setValue(selected.configurationDataId);
    }
  }

  clearMaterialCategory() {
    this.materialForm.get('materialCategory').reset();
    this.materialForm.get('materialCategory_Id').reset();
  }

  async openMaterialTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Material Type',
      data: this.materialTypes,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'Type Code',
        name: 'Type Name',
      },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.materialForm.get('materialTypeName').setValue(selected.name);
      this.materialForm.get('materialType_Id').setValue(selected.configurationDataId);
    }
  }

  clearMaterialType() {
    this.materialForm.get('materialTypeName').reset();
    this.materialForm.get('materialType_Id').reset();
  }

  async openUomPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select UOM',
      data: this.uomList,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'UOM Code',
        name: 'UOM Name',
      },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.materialForm.get('uom').setValue(selected.name);
      this.materialForm.get('uom_Id').setValue(selected.configurationDataId);
    }
  }

  clearUom() {
    this.materialForm.get('uom').reset();
    this.materialForm.get('uom_Id').reset();
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  fetchMaterialData() {
    const searchFilterDto: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    searchFilterDto.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());
    searchFilterDto.status = this.getValidValue(this.searchForm.get('statusFilter')?.value);

    this.cargoMasterService.getAllMaterials(searchFilterDto).subscribe({
      next: (response) => {
        this.dataSource = new MatTableDataSource();
        if (response.status === "OK") {
          this.dataSource = new MatTableDataSource(response.data.content);
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.data.totalElements;
          });
        } else {
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
        }
      },
      error: (error) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading material data:',
          text: error.message,
          allowOutsideClick: false,
        });
      },
    });
  }

  applyFilter() {
    this.currentPage = 0;
    this.fetchMaterialData();
  }

  clearSearch() {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchForm.get('statusFilter')?.setValue('');
    this.applyFilter();
  }

  editForm(material: any) {
    console.log('edit material', material);

    this.isEditMode = true;
    this.materialForm.get('materialCode')?.disable();

    this.materialForm.patchValue({
      materialId: material.materialId || '',
      materialCode: material.materialCode || '',
      materialName: material.materialName || '',
      materialCategory: material.category?.name || '',
      materialCategory_Id: material.category?.configurationDataId || null,
      hsnCode: material.hsnCode,
      materialTypeName: material.materialType?.name || '',
      materialType_Id: material.materialType?.configurationDataId || null,
      uom: material.umo?.name || '' || '',
      uom_Id: material.umo?.configurationDataId || null,
      status: material.status,
      remarks: material.remarks || '',
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  closeForm() {
    this.isEditMode = false;
    this.materialForm.reset();
    this.materialForm.get('materialCode')?.enable();
  }

  saveMaterial() {
    if (this.materialForm.invalid) {
      this.materialForm.markAllAsTouched();
      return;
    }

    const formValue = this.materialForm.getRawValue();

    const payload: any = {
      materialCode: formValue.materialCode,
      materialName: formValue.materialName,
      hsnCode: formValue.hsnCode || '',
      remarks: formValue.remarks || '',
      category: {
        configurationDataId: formValue.materialCategory_Id
      },
      materialType: {
        configurationDataId: formValue.materialType_Id
      },
      umo: {
        configurationDataId: formValue.uom_Id
      }
    };

    if (this.isEditMode) {
      payload.materialId = formValue.materialId;
      payload.status = formValue.status;
    } else {
      payload.status = true;
    }

    console.log('Payload to send:', payload);

    if (this.isEditMode) {
      this.updateMaterial(payload);
    } else {
      this.addMaterial(payload);
    }
  }

  addMaterial(payload: any) {
    this.cargoMasterService.addMaterial(payload).subscribe({
      next: (response: any) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: response?.message,
            position: 'top',
            allowOutsideClick: false
          }).then((result) => {
            if (result.isConfirmed) {
              this.fetchMaterialData();
              this.closeForm();
            }
          });
        } else {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error',
            text: response.message,
            allowOutsideClick: false,
          });
        }
      },
      error: (err) => {
        console.error('Add Material Error:', err);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error',
          text: err?.error?.message || 'Failed to add material. Please try again later.',
          allowOutsideClick: false,
        });
      }
    });
  }

  updateMaterial(payload: any) {
    this.cargoMasterService.updateMaterial(payload).subscribe({
      next: (response: any) => {
        if (response.status === 'OK') {
          Swal.fire({
            icon: 'success',
            title: 'Success',
            text: response?.message,
            position: 'top',
            allowOutsideClick: false
          }).then((result) => {
            if (result.isConfirmed) {
              this.fetchMaterialData();
              this.closeForm();
            }
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: response?.message,
            position: 'top',
            allowOutsideClick: false
          });
        }
      },
      error: (err) => {
        console.error('Update Material Error:', err);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err?.error?.message || 'Failed to update material. Please try again later.',
          position: 'top',
          allowOutsideClick: false
        });
      }
    });
  }

  deleteMaterial(material: any): void {
    console.log(material);

    Swal.fire({
      title: 'Delete Material?',
      text: `Do you really want to delete the material: ${material.materialName || 'this material'}?`,
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.cargoMasterService.deleteMaterial(material.materialId).subscribe({
          next: (data) => {
            // Calculate if we were on the last page with only one item
            const totalItemsAfterDelete = this.paginator.length - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.paginator.pageSize) - 1;

            // If we're now beyond the last page, go to previous page
            if (this.paginator.pageIndex > lastPageIndex) {
              this.currentPage = lastPageIndex;
            }
            if (data.status === 'OK') {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: data.message || 'Material has been deleted.',
                allowOutsideClick: false,
              }).then((result) => {
                if (result.isConfirmed) {
                  this.fetchMaterialData();
                }
              });
            } else {
              Swal.fire({
                position: 'top',
                icon: 'error',
                title: 'Error',
                text: data.message || 'Failed to delete material.',
                allowOutsideClick: false,
              });
            }
          },
          error: (error) => {
            console.error(error);
            Swal.fire({
              position: 'top',
              icon: 'error',
              title: 'Error deleting material',
              text: error?.error?.message || 'An unexpected error occurred.',
              allowOutsideClick: false,
            });
          }
        });
      }
    });
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.fetchMaterialData();
  }
}