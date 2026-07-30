import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-jetty-movement-validation-report',
  templateUrl: './jetty-movement-validation-report.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class JettyMovementValidationReportComponent implements OnInit {

  displayedColumns: string[] = [
    'srno',
    'vin',
    'rfidTag',
    'jettyExitTime',
    'vesselMappingStatus',
    'barrierValidationStatus',
    'blockReason'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];
  totalRows = 0;

  searchForm!: FormGroup;

  // Sample mock data – you can expand this
  private mockData = [
    {
      vin: 'IMO9456789-078',
      rfidTag: 'RFID9876543210',
      jettyExitTime: '2025-07-10T14:35:00',
      vesselMappingStatus: 'Mapped',
      barrierValidationStatus: 'Validated',
      blockReason: null
    },
    {
      vin: 'IMO9321456-092',
      rfidTag: 'RFID1234567890',
      jettyExitTime: '2025-07-12T09:20:00',
      vesselMappingStatus: 'Not Mapped',
      barrierValidationStatus: 'Failed',
      blockReason: 'No vessel found for this RFID'
    },
    {
      vin: 'IMO9567890-105',
      rfidTag: 'RFID4567891234',
      jettyExitTime: '2025-07-05T16:45:00',
      vesselMappingStatus: 'Mapped',
      barrierValidationStatus: 'Pending',
      blockReason: null
    },
    {
      vin: 'IMO9789012-119',
      rfidTag: 'RFID7891234567',
      jettyExitTime: '2025-07-15T11:10:00',
      vesselMappingStatus: 'Mapped',
      barrierValidationStatus: 'Validated',
      blockReason: null
    },
    {
      vin: 'IMO9234567-084',
      rfidTag: 'RFID3216549870',
      jettyExitTime: '2025-07-08T13:55:00',
      vesselMappingStatus: 'Not Mapped',
      barrierValidationStatus: 'Failed',
      blockReason: 'RFID tag expired'
    }
    // Add more rows as needed...
  ];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadMockData();

    // Default: last 7 days (you can change to 30 or today only)
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 7);

    this.searchForm.patchValue({
      fromDate: past,
      toDate: today
    });

    this.applyFilters();
  }

  private initForms() {
    this.searchForm = this.fb.group({
      vessel: [''],
      rfidTag: [''],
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

    const vesselFilter = (this.searchForm.get('vessel')?.value || '').toLowerCase().trim();
    const rfidFilter = (this.searchForm.get('rfidTag')?.value || '').toLowerCase().trim();
    const fromDate = this.searchForm.get('fromDate')?.value;
    const toDate = this.searchForm.get('toDate')?.value;

    // Vessel filter
    if (vesselFilter) {
      filtered = filtered.filter(item =>
        (item.vin || '').toLowerCase().includes(vesselFilter)
      );
    }

    // RFID Tag filter
    if (rfidFilter) {
      filtered = filtered.filter(item =>
        (item.rfidTag || '').toLowerCase().includes(rfidFilter)
      );
    }

    // Date range filter (using jettyExitTime)
    if (fromDate) {
      filtered = filtered.filter(item => new Date(item.jettyExitTime) >= fromDate);
    }

    if (toDate) {
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      filtered = filtered.filter(item => new Date(item.jettyExitTime) <= endOfDay);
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
