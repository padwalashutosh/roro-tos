import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { VehicleMasterService } from './vehicle-master.service';

@Component({
  selector: 'app-vehicle-master',
  templateUrl: './vehicle-master.component.html',
  styleUrl: './vehicle-master.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class VehicleMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'vinNumber',
    'make',
    'model',
    //'color',
    'variant',
    'fuelType',
    'transmission',
    'status'
  ];

  dataSource = new MatTableDataSource<any>();
  searchForm!: FormGroup;

  // Pagination
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];

  // File upload
  selectedFile: File | null = null;
  selectedFileName = '';

  constructor(
    private fb: FormBuilder,
    private vehicleService: VehicleMasterService
  ) { }

  // ─── Lifecycle ────────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.initSearchForm();
    this.loadVehicles();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .subscribe(() => this.applyFilter());
  }

  ngAfterViewInit(): void {
    //this.dataSource.paginator = this.paginator;
  }

  // ─── Search Form ──────────────────────────────────────────────────────────────

  initSearchForm(): void {
    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  // ─── File Upload ──────────────────────────────────────────────────────────────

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

  // ─── Save (Upload) ────────────────────────────────────────────────────────────

  save(): void {
    if (!this.selectedFile) {
      Swal.fire({
        icon: 'error',
        title: 'File Required',
        text: 'Please upload a Vehicle Excel file before saving.',
        position: 'top',
        allowOutsideClick: false,
      });
      return;
    }

    this.vehicleService.uploadVehicleExcel(this.selectedFile).subscribe({
      next: (res) => {
        if (res.status === 'OK' || res.status === 'CREATED') {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Upload Successful',
            text: res.message || 'Vehicle data uploaded successfully!',
            allowOutsideClick: false,
          }).then(() => {
            this.reset();
            this.loadVehicles();
          });
        } else {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Upload Failed',
            text: res.message || 'Failed to upload the Excel file.',
            allowOutsideClick: false,
          });
        }
      },
      error: (err) => console.error('Upload Error:', err)
    });
  }

  downloadTemplate(): void {
  this.vehicleService.downloadTemplate().subscribe({
    next: (blob: Blob) => {

      const fileURL = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = fileURL;
      link.download = 'Vehicle_Upload_Template.xlsx';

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

  // ─── Load / Search ────────────────────────────────────────────────────────────

 loadVehicles(): void {
  const filterDto: any = {
    page: this.currentPage,
    size: this.pageSize,
  };

  const query = this.searchForm.get('searchQuery')?.value?.trim();
  if (query) filterDto.query = query;

  const status = this.searchForm.get('statusFilter')?.value;
  if (status !== '' && status !== null && status !== undefined) {
    filterDto.status = status;
  }

  this.vehicleService.searchVehicles(filterDto).subscribe({
    next: (response) => {
      if (response.status === 'OK') {
        this.dataSource.data = response.dataList || [];
        this.totalRows = response.pageData?.totalElements || 0;

        setTimeout(() => {
          this.paginator.length = this.totalRows;
          this.paginator.pageIndex = this.currentPage;
        });
      } else {
        this.dataSource.data = [];
        this.totalRows = 0;
      }
    },
    error: (err) => {
      Swal.fire({
        position: 'top',
        icon: 'error',
        title: 'Error Loading Vehicles',
        text: err?.message || 'Unexpected error occurred.',
        allowOutsideClick: false,
      });
    }
  });
}
  applyFilter(): void {
    this.currentPage = 0;
    this.loadVehicles();
  }

  clearSearch(): void {
    this.searchForm.get('searchQuery')?.setValue('');
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadVehicles();
  }

  // ─── Reset ────────────────────────────────────────────────────────────────────

  reset(): void {
    this.selectedFile = null;
    this.selectedFileName = '';
  }
}