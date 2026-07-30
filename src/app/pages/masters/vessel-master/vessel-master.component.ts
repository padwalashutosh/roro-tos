import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { VesselMasterService } from 'src/app/services/vessel-master.service';
import { VesselsDto } from 'src/app/interface/request/vesselsDto';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { formatDate } from '@angular/common';

@Component({
  selector: 'app-vessel-master',
  templateUrl: './vessel-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class VesselMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  /** today used as [min] for certificate validity datepickers */
  today: Date = new Date();

  displayedColumns: string[] = [
    'srno',
    'vesselName',
    'imoNumber',
    'vesselCapacity',
    'vesselPrefix',
    'vesselType',
    'vesselCategory',
    'isActive',
    'actions'
  ];

  dataSource = new MatTableDataSource<VesselsDto>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  vesselForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedVesselId: number | null = null;

  // Dropdown lists
  vesselPrefixList: any[] = [];
  vesselTypeList: any[] = [];
  vesselCategoryList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private sharedUtils: SharedUtilsService,
    private vesselService: VesselMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadDropdowns();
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

  // ─────────────────────────────────────────────────────────────
  //  Form Init
  // ─────────────────────────────────────────────────────────────

  private initForms(): void {
    this.vesselForm = this.fb.group({
      // Basic
      vesselId: [null],
      vesselName: ['', [Validators.required, Validators.maxLength(100)]],
      imoNumber: ['', [Validators.required]],
      vesselCapacity: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],

      // Vessel Prefix popup pair
      vesselPrefixDisplay: ['', Validators.required],
      vesselPrefixId: [null, Validators.required],

      // Vessel Type popup pair
      vesselTypeDisplay: ['', Validators.required],
      vesselTypeId: [null, Validators.required],

      // Vessel Category popup pair
      vesselCategoryDisplay: ['', Validators.required],
      vesselCategoryId: [null, Validators.required],

      callSign: [''],
      builtPlace: [''],
      noOfDeck: [''],
      builtYear: [null],
      isActive: [true],

      // Certificates
      shipRegistryCertNo: [''],
      shipRegistryCertValidity: [null],
      safetyMgmtCertNo: [''],
      safetyMgmtCertValidity: [null],
      ispsCompliance: [null],

      // Dimensions
      lengthOverall: [null],
      beam: [null],
      lbp: [null],
      teuCapacity: [''],
      grossTonnage: [null],
      netTonnage: [null],
      deadWeightTonnage: [null],
      maxSpeed: [null],

      // Owner & Engine
      ownerName: [''],
      contactPerson: [''],
      noOfEngines: [''],
      mmsiNo: [''],
      remarks: [''],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  // ─────────────────────────────────────────────────────────────
  //  Dropdowns
  // ─────────────────────────────────────────────────────────────

  private loadDropdowns(): void {
    this.vesselService.getVesselPrefixes().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselPrefixList = res.data?.configurationDataSets || [];
        }
      },
      error: (err) => console.error('Error loading vessel prefixes:', err)
    });

    this.vesselService.getVesselTypes().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (err) => console.error('Error loading vessel types:', err)
    });

    this.vesselService.getVesselCategories().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselCategoryList = res.dataList || [];
        }
      },
      error: (err) => console.error('Error loading vessel categories:', err)
    });
  }

  // ─────────────────────────────────────────────────────────────
  //  Popup Selectors
  // ─────────────────────────────────────────────────────────────

  async openVesselPrefixPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel Prefix',
      data: this.vesselPrefixList,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'Code',
        name: 'Name'
      },
      valueField: 'configurationDataId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.vesselForm.get('vesselPrefixDisplay')?.setValue(selected.name);
      this.vesselForm.get('vesselPrefixId')?.setValue(selected.configurationDataId);
    }
  }

  clearVesselPrefix(): void {
    this.vesselForm.get('vesselPrefixDisplay')?.reset();
    this.vesselForm.get('vesselPrefixId')?.reset();
  }

  async openVesselTypePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel Type',
      data: this.vesselTypeList,
      displayFields: ['code', 'name'],
      columnHeaders: {
        code: 'Code',
        name: 'Name'
      },
      valueField: 'configurationDataId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.vesselForm.get('vesselTypeDisplay')?.setValue(selected.name);
      this.vesselForm.get('vesselTypeId')?.setValue(selected.configurationDataId);
    }
  }

  clearVesselType(): void {
    this.vesselForm.get('vesselTypeDisplay')?.reset();
    this.vesselForm.get('vesselTypeId')?.reset();
  }

  async openVesselCategoryPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel Category',
      data: this.vesselCategoryList,
      displayFields: ['categoryCode', 'categoryName'],
      columnHeaders: {
        categoryCode: 'Code',
        categoryName: 'Category Name'
      },
      valueField: 'vesselCategoryId',
      width: 700,
      allowOutsideClick: false,
    });

    if (selected) {
      this.vesselForm.get('vesselCategoryDisplay')?.setValue(selected.categoryName);
      this.vesselForm.get('vesselCategoryId')?.setValue(selected.vesselCategoryId);
    }
  }

  clearVesselCategory(): void {
    this.vesselForm.get('vesselCategoryDisplay')?.reset();
    this.vesselForm.get('vesselCategoryId')?.reset();
  }

  // ─────────────────────────────────────────────────────────────
  //  Helpers
  // ─────────────────────────────────────────────────────────────

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  /**
   * Format a Date object or string to 'yyyy-MM-dd' for backend payload.
   * Returns null if value is falsy.
   */
  private formatDateOnly(value: any): string | null {
    if (!value) return null;
    try {
      return formatDate(value, 'yyyy-MM-dd', 'en-IN');
    } catch {
      return null;
    }
  }

  // ─────────────────────────────────────────────────────────────
  //  Load Table Data
  // ─────────────────────────────────────────────────────────────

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

    this.vesselService.searchVessels(request).subscribe({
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
        console.error('Error loading vessel data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessel data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

  // ─────────────────────────────────────────────────────────────
  //  Save / Update
  // ─────────────────────────────────────────────────────────────

  saveVessel(): void {
    if (this.vesselForm.invalid) {
      this.vesselForm.markAllAsTouched();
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

    const fv = this.vesselForm.value;

    const vesselData: VesselsDto = {
      vesselName: fv.vesselName,
      imoNumber: fv.imoNumber,
      vesselCapacity: Number(fv.vesselCapacity),
      remarks: fv.remarks || undefined,

      vesselPrefix: fv.vesselPrefixId
        ? { configurationDataId: fv.vesselPrefixId } as any
        : undefined,
      vesselType: fv.vesselTypeId
        ? { configurationDataId: fv.vesselTypeId } as any
        : undefined,
      vesselCategory: fv.vesselCategoryId
        ? { vesselCategoryId: fv.vesselCategoryId } as any
        : undefined,

      callSign: fv.callSign || undefined,
      builtPlace: fv.builtPlace || undefined,
      noOfDeck: fv.noOfDeck ? Number(fv.noOfDeck) : undefined,
      builtYear: this.formatDateOnly(fv.builtYear) ?? undefined,

      shipRegistryCertNo: fv.shipRegistryCertNo || undefined,
      shipRegistryCertValidity: this.formatDateOnly(fv.shipRegistryCertValidity) ?? undefined,
      safetyMgmtCertNo: fv.safetyMgmtCertNo || undefined,
      safetyMgmtCertValidity: this.formatDateOnly(fv.safetyMgmtCertValidity) ?? undefined,
      ispsCompliance: fv.ispsCompliance !== null && fv.ispsCompliance !== undefined
        ? fv.ispsCompliance : undefined,

      lengthOverall: fv.lengthOverall !== null && fv.lengthOverall !== '' ? Number(fv.lengthOverall) : undefined,
      beam: fv.beam !== null && fv.beam !== '' ? Number(fv.beam) : undefined,
      lbp: fv.lbp !== null && fv.lbp !== '' ? Number(fv.lbp) : undefined,
      teuCapacity: fv.teuCapacity ? Number(fv.teuCapacity) : undefined,
      grossTonnage: fv.grossTonnage !== null && fv.grossTonnage !== '' ? Number(fv.grossTonnage) : undefined,
      netTonnage: fv.netTonnage !== null && fv.netTonnage !== '' ? Number(fv.netTonnage) : undefined,
      deadWeightTonnage: fv.deadWeightTonnage !== null && fv.deadWeightTonnage !== '' ? Number(fv.deadWeightTonnage) : undefined,
      maxSpeed: fv.maxSpeed !== null && fv.maxSpeed !== '' ? Number(fv.maxSpeed) : undefined,

      ownerName: fv.ownerName || undefined,
      contactPerson: fv.contactPerson || undefined,
      noOfEngines: fv.noOfEngines ? Number(fv.noOfEngines) : undefined,
      mmsiNo: fv.mmsiNo || undefined,
    };

    if (this.isEditMode && this.selectedVesselId) {
      vesselData.vesselId = this.selectedVesselId;
      vesselData.isActive = fv.isActive;

      this.vesselService.updateVessel(vesselData).subscribe({
        next: (response) => {
          if (response.status === 'OK') {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'Vessel updated successfully!',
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
              text: response.message || 'Failed to update vessel.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error updating vessel:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error updating vessel',
            text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
            position: 'top',
            allowOutsideClick: false
          });
        }
      });

    } else {
      this.vesselService.addVessel(vesselData).subscribe({
        next: (response) => {
          if (response.status === 'CREATED') {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: response.message || 'Vessel added successfully!',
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
              text: response.message || 'Failed to add vessel.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Error adding vessel:', error);
          Swal.fire({
            icon: 'error',
            title: 'Error adding vessel',
            text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
            position: 'top',
            allowOutsideClick: false
          });
        }
      });
    }
  }

  // ─────────────────────────────────────────────────────────────
  //  Edit
  // ─────────────────────────────────────────────────────────────

  editForm(element: VesselsDto): void {
    this.isEditMode = true;
    this.selectedVesselId = element.vesselId!;

    this.vesselForm.patchValue({
      vesselId: element.vesselId,
      vesselName: element.vesselName,
      imoNumber: element.imoNumber,
      vesselCapacity: element.vesselCapacity,

      vesselPrefixDisplay: element.vesselPrefix?.name ?? '',
      vesselPrefixId: element.vesselPrefix?.configurationDataId ?? null,

      vesselTypeDisplay: element.vesselType?.name ?? '',
      vesselTypeId: element.vesselType?.configurationDataId ?? null,

      vesselCategoryDisplay: element.vesselCategory?.categoryName ?? '',
      vesselCategoryId: element.vesselCategory?.vesselCategoryId ?? null,

      callSign: element.callSign || '',
      builtPlace: element.builtPlace || '',
      noOfDeck: element.noOfDeck ?? '',
      builtYear: element.builtYear ? new Date(element.builtYear) : null,
      isActive: element.isActive,

      shipRegistryCertNo: element.shipRegistryCertNo || '',
      shipRegistryCertValidity: element.shipRegistryCertValidity
        ? new Date(element.shipRegistryCertValidity) : null,
      safetyMgmtCertNo: element.safetyMgmtCertNo || '',
      safetyMgmtCertValidity: element.safetyMgmtCertValidity
        ? new Date(element.safetyMgmtCertValidity) : null,
      ispsCompliance: element.ispsCompliance !== undefined ? element.ispsCompliance : null,

      lengthOverall: element.lengthOverall ?? null,
      beam: element.beam ?? null,
      lbp: element.lbp ?? null,
      teuCapacity: element.teuCapacity ?? '',
      grossTonnage: element.grossTonnage ?? null,
      netTonnage: element.netTonnage ?? null,
      deadWeightTonnage: element.deadWeightTonnage ?? null,
      maxSpeed: element.maxSpeed ?? null,

      ownerName: element.ownerName || '',
      contactPerson: element.contactPerson || '',
      noOfEngines: element.noOfEngines ?? '',
      mmsiNo: element.mmsiNo || '',
      remarks: element.remarks || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─────────────────────────────────────────────────────────────
  //  Delete
  // ─────────────────────────────────────────────────────────────

  deleteVessel(element: VesselsDto): void {
    const vesselId = element.vesselId;

    if (!vesselId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Vessel ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Vessel?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.vesselService.deleteVessel(vesselId).subscribe({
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
                text: response.message || 'Vessel deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete vessel.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting vessel',
              text: error.error?.message || error.message || 'An error occurred while deleting. Please try again.',
              position: 'top',
              allowOutsideClick: false
            });
          }
        });
      }
    });
  }

  // ─────────────────────────────────────────────────────────────
  //  Filter / Pagination / Reset
  // ─────────────────────────────────────────────────────────────

  applyFilter(): void {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({ searchQuery: '', statusFilter: '' });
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
    this.vesselForm.reset({
      vesselId: null,
      vesselName: '',
      imoNumber: '',
      vesselCapacity: '',

      vesselPrefixDisplay: '',
      vesselPrefixId: null,

      vesselTypeDisplay: '',
      vesselTypeId: null,

      vesselCategoryDisplay: '',
      vesselCategoryId: null,

      callSign: '',
      builtPlace: '',
      noOfDeck: '',
      builtYear: null,
      isActive: true,

      shipRegistryCertNo: '',
      shipRegistryCertValidity: null,
      safetyMgmtCertNo: '',
      safetyMgmtCertValidity: null,
      ispsCompliance: null,

      lengthOverall: null,
      beam: null,
      lbp: null,
      teuCapacity: '',
      grossTonnage: null,
      netTonnage: null,
      deadWeightTonnage: null,
      maxSpeed: null,

      ownerName: '',
      contactPerson: '',
      noOfEngines: '',
      mmsiNo: '',
      remarks: '',
    });

    this.vesselForm.markAsUntouched();
    this.vesselForm.markAsPristine();

    // Object.keys(this.vesselForm.controls).forEach(key => {
    //   const control = this.vesselForm.get(key);
    //   if (control) {
    //     control.setErrors(null);
    //     control.markAsUntouched();
    //     control.markAsPristine();
    //   }
    // });

    this.isEditMode = false;
    this.selectedVesselId = null;
  }
}