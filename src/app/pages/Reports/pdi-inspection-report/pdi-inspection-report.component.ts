import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { PdiInspectionReportService } from '../pdi-inspection-report.service';

@Component({
  selector: 'app-pdi-inspection-report',
  templateUrl: './pdi-inspection-report.component.html',
  styleUrl: './pdi-inspection-report.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class PdiInspectionReportComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'vin',
    'verifiedByName',
    'remark',
    'isActive',
    'actions'
  ];

  pdiCompleted = 0;
  pdiPending = 0;
  pdiHold = 0;

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  searchForm!: FormGroup;


  selectedPdi: any = null;
  showViewModal = false;
  dmsBaseUrl = 'http://192.168.1.204:8080';
  selectedImage: string = '';

  imageTranslateX = 0;

imageTranslateY = 0;

isDragging = false;

startX = 0;

startY = 0;

imageZoom = 1;

  constructor(
    private fb: FormBuilder,
    private pdiService: PdiInspectionReportService
  ) { }

  ngOnInit(): void {
    this.initForm();
    this.loadData();
    this.loadPdiStatus();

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

  private initForm(): void {
    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }


zoomImage(event: WheelEvent): void {

  event.preventDefault();

  const zoomStep = 0.1;

  if (event.deltaY < 0) {
    this.imageZoom += zoomStep;
  } else {
    this.imageZoom -= zoomStep;
  }

  this.imageZoom = Math.min(Math.max(this.imageZoom, 1), 5);
}

resetImageView(): void {

  this.selectedImage = '';

  this.imageZoom = 1;
}

  viewRecord(row: any): void {

    this.selectedPdi = row;

    this.showViewModal = true;

    console.log('Selected PDI:', this.selectedPdi);
  }
  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  loadPdiStatus(): void {
    this.pdiService.getPdiStatus().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.pdiCompleted = res.data?.pdiCompleted ?? 0;
          this.pdiPending = res.data?.pdiPending ?? 0;
          this.pdiHold = res.data?.pdiHold ?? 0;
        }
      },
      error: (err) => console.error('Error loading PDI status:', err)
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
      request.status = statusValue === 'true' ? true : statusValue === 'false' ? false : null;
    } else {
      request.status = null;
    }

    this.pdiService.searchPdi(request).subscribe({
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
        console.error('Error loading PDI data:', error);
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

  closeModal(): void {

    this.showViewModal = false;

    this.selectedPdi = null;
  }

  getImageUrl(documentId: number): string {

    if (!documentId) {
      return '';
    }

    return `${this.dmsBaseUrl}/dms-service/api/v1/documents/download/${documentId}`;
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  openImage(url: string): void {
    window.open(url, '_blank');
  }
}