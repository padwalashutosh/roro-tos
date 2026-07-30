import {
  Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { VesselPlanningService } from './vessel-planning.service';
import { VesselPlanningDto } from 'src/app/interface/request/vesselPlanningDto';
import { VesselsDto } from 'src/app/interface/request/vesselsDto';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';

@Component({
  selector: 'app-vessel-planning',
  templateUrl: './vessel-planning.component.html',
  styleUrl: './vessel-planning.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class VesselPlanningComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'vesselName',
    'imoNumber',
    'actions'
  ];

  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  dataSource = new MatTableDataSource<any>();
  planForm!: FormGroup;
  searchForm!: FormGroup;

  vesselPlanningDto: VesselPlanningDto = new VesselPlanningDto();

  isEditMode = false;
  selectedPlanningId: number | null = null;

  imoLoading = false;
  resolvedVesselId: number | null = null;

  // Dropdown list for IMO Number popup
  vesselList: any[] = [];

  selectedFile: File | null = null;
  selectedFileName = '';

  constructor(
    private fb: FormBuilder,
    private vesselService: VesselPlanningService,
    private sharedUtils: SharedUtilsService,
  ) { }

  // ─── Lifecycle ────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.initForms();
    this.loadVesselList();
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  // ─── Forms ────────────────────────────────────────────────────────────────

  private initForms(): void {
    this.planForm = this.fb.group({
      imoNumber:      ['', Validators.required],
      vesselName:     [{ value: '', disabled: true }],
      vesselCapacity: [{ value: '', disabled: true }],
    });

    this.searchForm = this.fb.group({
      searchQuery: ['']
    });
  }

  // ─── IMO Number popup (dropdown) ───────────────────────────────────────────

  loadVesselList(): void {
    this.vesselService.getAllVessels().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselList = res.dataList || [];
        }
      },
      error: (error) => {
        console.error('Error loading vessels:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessels',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openImoNumberPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel by IMO Number',
      data: this.vesselList,
      displayFields: ['imoNumber'],
      columnHeaders: {
        imoNumber: 'IMO Number',
        // vesselName: 'Vessel Name',
      },
      valueField: 'vesselId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.planForm.get('imoNumber')?.setValue(selected.imoNumber);
      this.resolveVesselByImo(selected.imoNumber);
    }
  }

  clearImoNumber() {
    this.planForm.get('imoNumber')?.reset();
    this.clearVesselDetails();
  }

  private resolveVesselByImo(imo: string): void {
    if (!imo) {
      this.clearVesselDetails();
      return;
    }

    this.imoLoading = true;
    this.vesselService.getVesselByImoNumber(imo).subscribe({
      next: (res) => {
        this.imoLoading = false;
        if (res.status === 'OK' && res.data) {
          const vessel = res.data;
          this.resolvedVesselId = vessel.vesselId;
          this.planForm.get('vesselName')?.setValue(vessel.vesselName || '');
          this.planForm.get('vesselCapacity')?.setValue(vessel.vesselCapacity ?? '');
        } else {
          this.clearVesselDetails();
          Swal.fire({
            position: 'top',
            icon: 'warning',
            title: 'Vessel Not Found',
            text: 'No vessel found for the selected IMO Number.',
            allowOutsideClick: false,
          });
        }
      },
      error: () => {
        this.imoLoading = false;
        this.clearVesselDetails();
      }
    });
  }

  downloadTemplate(): void {
    this.vesselService.downloadTemplate().subscribe({
      next: (blob: Blob) => {
        const fileURL = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = fileURL;
        link.download = 'VesselPlanning.xlsx';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(fileURL);
      },
      error: (err) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Download Failed',
          text: err?.message || 'Unable to download template.',
          allowOutsideClick: false
        });
      }
    });
  }

  private clearVesselDetails(): void {
    this.resolvedVesselId = null;
    this.planForm.get('vesselName')?.setValue('');
    this.planForm.get('vesselCapacity')?.setValue('');
  }

  // ─── File Upload ──────────────────────────────────────────────────────────

  onFileUpload(event: any): void {
    const file: File = event.target.files[0];
    if (!file) return;
    this.selectedFile = file;
    this.selectedFileName = file.name;
  }

  clearFile(input: HTMLInputElement): void {
    input.value = '';
    this.selectedFile = null;
    this.selectedFileName = '';
  }

  // ─── Load Table Data ──────────────────────────────────────────────────────

  loadData(): void {
    const filterDto: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    const query = this.searchForm.get('searchQuery')?.value?.trim();
    if (query) filterDto.query = query;

    this.vesselService.searchVesselPlanning(filterDto).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.dataSource.data = response.dataList || [];
          this.totalRows = response.pageData?.totalElements || 0;
        } else {
          this.dataSource.data = [];
          this.totalRows = 0;
        }
      },
      error: (error) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessel planning',
          text: error?.message || 'Unexpected error',
          allowOutsideClick: false,
        });
      }
    });
  }

  // ─── Save (Upload) ────────────────────────────────────────────────────────

  save(): void {
    if (this.planForm.invalid) {
      this.planForm.markAllAsTouched();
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

    if (!this.resolvedVesselId) {
      Swal.fire({
        icon: 'error',
        title: 'Vessel Not Resolved',
        text: 'Please select a valid IMO Number to resolve the vessel before saving.',
        position: 'top',
        allowOutsideClick: false,
      });
      return;
    }

    if (!this.selectedFile) {
      Swal.fire({
        icon: 'error',
        title: 'File Required',
        text: 'Please upload the Vessel Planning Excel file before saving.',
        position: 'top',
        allowOutsideClick: false,
      });
      return;
    }

    this.vesselService.uploadVesselPlanningFile(this.selectedFile, this.resolvedVesselId).subscribe({
      next: (uploadRes) => {
        if (uploadRes.status === 'OK' || uploadRes.status === 'CREATED') {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Success',
            text: uploadRes.message || 'Vessel planning uploaded successfully!',
            allowOutsideClick: false,
          }).then(() => {
            this.reset();
            this.loadData();
          });
        } else {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Upload Failed',
            text: uploadRes.message || 'Failed to upload the Excel file.',
            allowOutsideClick: false,
          });
        }
      },
      error: (err) => console.error('Upload Error:', err)
    });
  }

  // ─── Edit ─────────────────────────────────────────────────────────────────

  edit(element: any): void {
    this.isEditMode = true;
    this.selectedPlanningId = element.vesselPlanningId;
    this.resolvedVesselId = element.vessel?.vesselId || null;

    this.planForm.patchValue({
      imoNumber:      element.vessel?.imoNumber      || '',
      vesselName:     element.vessel?.vesselName     || '',
      vesselCapacity: element.vessel?.vesselCapacity ?? '',
    });

    this.selectedFileName = element.fileName || '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─── Delete ───────────────────────────────────────────────────────────────

  delete(element: any): void {
    const id = element.vesselPlanningId;
    if (!id) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Vessel Planning ID is missing.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are You Sure?',
      text: 'Do you want to delete this Vessel Planning record?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.vesselService.deleteVesselPlanning(id).subscribe({
          next: (response) => {
            const totalAfterDelete = this.paginator.length - 1;
            const lastPage = Math.ceil(totalAfterDelete / this.paginator.pageSize) - 1;
            if (this.paginator.pageIndex > lastPage) {
              this.currentPage = Math.max(0, lastPage);
            }
            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: response.message || 'Vessel planning deleted successfully!',
              allowOutsideClick: false,
            }).then(() => this.loadData());
          },
          error: (err) => console.error('Delete Error:', err)
        });
      }
    });
  }

  // ─── Filter / Pagination ──────────────────────────────────────────────────

  applyFilter(): void {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.get('searchQuery')?.setValue('');
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  // ─── Reset ────────────────────────────────────────────────────────────────

  reset(): void {
    this.planForm.reset();
    this.isEditMode = false;
    this.selectedPlanningId = null;
    this.resolvedVesselId = null;
    this.selectedFile = null;
    this.selectedFileName = '';
  }
}