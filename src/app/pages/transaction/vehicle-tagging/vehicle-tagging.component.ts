import { Component, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import Swal from 'sweetalert2';
import { VehicleTaggingService } from 'src/app/services/vehicle-tagging.service';

@Component({
  selector: 'app-vehicle-tagging',
  templateUrl: './vehicle-tagging.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class VehicleTaggingComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  isEditMode = false;

  displayedColumns: string[] = [
    'srno',
    'vin',
    'tagId',
    'tagType',
    'taggedTime',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  taggingForm!: FormGroup;
  searchForm!: FormGroup;

  // Resolved IDs after validation
  private resolvedVehicleId: number | null = null;
  private resolvedTagMasterId: number | null = null;
  private selectedId: number | null = null;

  // Validation state flags
  isValidatingVin = false;
  isValidatingTag = false;
  vinValidated = false;
  tagValidated = false;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private vehicleTaggingService: VehicleTaggingService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadTableData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ────────────────────────────────────────────────
  //  Forms
  // ────────────────────────────────────────────────

  private initForms(): void {
    this.taggingForm = this.fb.group({
      vin: ['', Validators.required],
      tagId: ['', Validators.required],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
    });
  }

  // ────────────────────────────────────────────────
  //  VIN Validation (on blur / Enter)
  // ────────────────────────────────────────────────

  onVinChange(): void {
    // Reset previous validation when user changes value
    this.vinValidated = false;
    this.resolvedVehicleId = null;
  }

  validateVin(): void {
    const vin = this.taggingForm.get('vin')?.value?.trim();
    if (!vin) return;

    this.isValidatingVin = true;
    this.vinValidated = false;
    this.resolvedVehicleId = null;

    this.vehicleTaggingService.validateVin(vin).subscribe({
      next: (res) => {
        this.isValidatingVin = false;
        const vehicleId = res?.data?.vehicle?.vehicleId;
        if (res?.status === 'OK' && vehicleId) {
          this.resolvedVehicleId = vehicleId;
          this.vinValidated = true;
        } else {
          this.taggingForm.get('vin')?.setErrors({ invalidVin: true });
        }
      },
      error: () => {
        this.isValidatingVin = false;
        this.taggingForm.get('vin')?.setErrors({ invalidVin: true });
      }
    });
  }

  // ────────────────────────────────────────────────
  //  Tag ID Validation (on blur / Enter)
  // ────────────────────────────────────────────────

  onTagChange(): void {
    this.tagValidated = false;
    this.resolvedTagMasterId = null;
  }

  validateTag(): void {
    const tag = this.taggingForm.get('tagId')?.value?.trim();
    if (!tag) return;

    this.isValidatingTag = true;
    this.tagValidated = false;
    this.resolvedTagMasterId = null;

    this.vehicleTaggingService.validateTag(tag).subscribe({
      next: (res) => {
        this.isValidatingTag = false;
        const tagMasterId = res?.data?.tag?.tagMasterId;
        if (res?.status === 'OK' && tagMasterId) {
          this.resolvedTagMasterId = tagMasterId;
          this.tagValidated = true;
        } else {
          this.taggingForm.get('tagId')?.setErrors({ invalidTag: true });
        }
      },
      error: () => {
        this.isValidatingTag = false;
        this.taggingForm.get('tagId')?.setErrors({ invalidTag: true });
      }
    });
  }

  // ────────────────────────────────────────────────
  //  Load Table Data
  // ────────────────────────────────────────────────

  loadTableData(): void {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    const q = this.searchForm.get('searchQuery')?.value?.trim();
    if (q) request.query = q;

    this.vehicleTaggingService.searchVehicleTagging(request).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.dataSource.data = res.dataList || [];
          this.totalRows = res.pageData?.totalElements || 0;
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = this.totalRows;
          });
        } else {
          this.dataSource.data = [];
          this.totalRows = 0;
        }
      },
      error: (err) => console.error('Error loading vehicle tagging data:', err)
    });
  }

  // ────────────────────────────────────────────────
  //  Save / Update
  // ────────────────────────────────────────────────

  saveTagging(): void {
    if (this.taggingForm.invalid) {
      this.taggingForm.markAllAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Missing Information',
        text: 'Please fill all required fields.',
        position: 'top',
        confirmButtonText: 'OK',
        allowOutsideClick: false,
      });
      return;
    }

    // In edit mode, IDs may already be resolved from the edit patch;
    // for a new entry the user must have triggered validation.
    if (!this.resolvedVehicleId) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        title: 'VIN Not Validated',
        text: 'Please validate the VIN before saving.',
        allowOutsideClick: false,
      });
      return;
    }

    if (!this.resolvedTagMasterId) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        title: 'Tag ID Not Validated',
        text: 'Please validate the Tag ID before saving.',
        allowOutsideClick: false,
      });
      return;
    }

  const payload: any = {
  vehicleId: this.resolvedVehicleId,
  tagMasterId: this.resolvedTagMasterId,
};

    const operation$ = this.isEditMode && this.selectedId
      ? this.vehicleTaggingService.updateVehicleTagging({ ...payload, vehicleTaggingId: this.selectedId })
      : this.vehicleTaggingService.addVehicleTagging(payload);

    operation$.subscribe({
      next: (res) => {
        const isOk = res.status === 'OK' || res.status === 'CREATED';
        if (isOk) {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Success',
            text: res.message || (this.isEditMode ? 'Updated successfully!' : 'Saved successfully!'),
            allowOutsideClick: false,
          }).then(() => {
            this.loadTableData();
            this.closeForm();
          });
        } else {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error',
            text: res.message || 'Operation failed.',
            allowOutsideClick: false,
          });
        }
      },
      error: (err) => console.error('Save error:', err)
    });
  }

  // ────────────────────────────────────────────────
  //  Edit
  // ────────────────────────────────────────────────

  editTagging(element: any): void {
    this.isEditMode = true;
    this.selectedId = element.vehicleTaggingId || null;

    // Pre-fill form with existing data
    this.taggingForm.patchValue({
      vin: element.vehicle?.vin || '',
      tagId: element.tag?.tagId || '',
    });

    // Pre-set resolved IDs so save works without re-validating
    this.resolvedVehicleId = element.vehicle?.vehicleId || null;
    this.resolvedTagMasterId = element.tag?.tagMasterId || null;
    this.vinValidated = true;
    this.tagValidated = true;

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ────────────────────────────────────────────────
  //  Delete
  // ────────────────────────────────────────────────

  deleteTagging(element: any): void {
    const id = element.vehicleTaggingId;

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
      text: 'You want to delete this tagging record?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        const totalAfterDelete = this.totalRows - 1;
        const lastPage = Math.ceil(totalAfterDelete / this.pageSize) - 1;
        if (this.currentPage > lastPage && lastPage >= 0) {
          this.currentPage = lastPage;
        } else if (totalAfterDelete <= 0) {
          this.currentPage = 0;
        }

        this.vehicleTaggingService.deleteVehicleTagging(id).subscribe({
          next: (res) => {
            if (res.status === 'OK') {
              Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: res.message || 'Record deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadTableData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: res.message || 'Failed to delete record.',
                allowOutsideClick: false,
              });
            }
          },
          error: (err) => console.error('Delete error:', err)
        });
      }
    });
  }

  // ────────────────────────────────────────────────
  //  Helpers
  // ────────────────────────────────────────────────

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  applyFilter(): void {
    this.currentPage = 0;
    this.loadTableData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({ searchQuery: '' });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadTableData();
  }

  closeForm(): void {
    this.taggingForm.reset({ vin: '', tagId: '' });
    this.isEditMode = false;
    this.selectedId = null;
    this.resolvedVehicleId = null;
    this.resolvedTagMasterId = null;
    this.vinValidated = false;
    this.tagValidated = false;
  }

  formatDateTime(dateStr: string): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleString('en-IN');
  }
}