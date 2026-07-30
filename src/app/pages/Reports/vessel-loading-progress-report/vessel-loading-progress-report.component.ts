import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-vessel-loading-progress-report',
  templateUrl: './vessel-loading-progress-report.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class VesselLoadingProgressReportComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'vesselName', 'voyageNo', 'vin', 'deckNo', 'laneNo',
    'bufferExitTime', 'jettyEntryTime', 'loadTime', 'loadingStatus', 'exceptionFlag'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];
  totalRows = 0;

  searchForm!: FormGroup;

  // Sample mock data
  private mockData = [
    {
      vesselName: 'MV Pacific Star',
      voyageNo: 'VOY-2025-078',
      vin: 'IMO9456789-078',
      deckNo: 'D3',
      laneNo: 'L12',
      bufferExitTime: '2025-07-10T08:45:00',
      jettyEntryTime: '2025-07-10T09:15:00',
      loadTime: 14.5,
      loadingStatus: 'Completed',
      exceptionFlag: false
    },
    {
      vesselName: 'MT Ocean Pride',
      voyageNo: 'VOY-2025-092',
      vin: 'IMO9321456-092',
      deckNo: 'D4',
      laneNo: 'L08',
      bufferExitTime: '2025-07-12T06:30:00',
      jettyEntryTime: '2025-07-12T07:10:00',
      loadTime: 28.0,
      loadingStatus: 'In Progress',
      exceptionFlag: true
    },
    {
      vesselName: 'MV Ganga Queen',
      voyageNo: 'VOY-2025-105',
      vin: 'IMO9567890-105',
      deckNo: 'D2',
      laneNo: 'L15',
      bufferExitTime: '2025-07-05T14:20:00',
      jettyEntryTime: '2025-07-05T15:05:00',
      loadTime: 9.75,
      loadingStatus: 'Completed',
      exceptionFlag: false
    },
    {
      vesselName: 'MT Sunrise Glory',
      voyageNo: 'VOY-2025-119',
      vin: 'IMO9789012-119',
      deckNo: 'D5',
      laneNo: 'L03',
      bufferExitTime: '2025-07-15T11:00:00',
      jettyEntryTime: '2025-07-15T12:30:00',
      loadTime: 42.0,
      loadingStatus: 'Delayed',
      exceptionFlag: true
    },
    // Add more realistic entries here...
  ];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadMockData();

    // Optional: Default last 30 days
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 30);
    this.searchForm.patchValue({
      fromDate: past,
      toDate: today
    });

    this.applyFilters();
  }

  private initForms() {
    this.searchForm = this.fb.group({
      searchQuery: [''],
      fromDate: [null],
      toDate: [null]
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private loadMockData() {
    this.dataSource.data = this.mockData;
    this.totalRows = this.mockData.length;
    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length = this.totalRows;
    });
  }

  applyFilters() {
    this.currentPage = 0;

    let filtered = [...this.mockData];

    const query = (this.searchForm.get('searchQuery')?.value || '').toLowerCase().trim();
    const fromDate = this.searchForm.get('fromDate')?.value;
    const toDate = this.searchForm.get('toDate')?.value;

    // Search Vessel Name OR Voyage No
    if (query) {
      filtered = filtered.filter(item =>
        item.vesselName.toLowerCase().includes(query) ||
        (item.voyageNo || '').toLowerCase().includes(query)
      );
    }

    // Date range filter (using bufferExitTime as example field)
    if (fromDate) {
      filtered = filtered.filter(item => new Date(item.bufferExitTime) >= fromDate);
    }
    if (toDate) {
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      filtered = filtered.filter(item => new Date(item.bufferExitTime) <= endOfDay);
    }

    this.dataSource.data = filtered;
    this.totalRows = filtered.length;

    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length = this.totalRows;
      if (this.currentPage * this.pageSize >= this.totalRows && this.currentPage > 0) {
        this.currentPage = 0;
        this.paginator.pageIndex = 0;
      }
    });
  }

  clearSearch() {
    this.searchForm.reset();
    this.applyFilters();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
  }
}
