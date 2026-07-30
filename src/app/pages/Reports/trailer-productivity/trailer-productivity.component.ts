import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-trailer-productivity',
  templateUrl: './trailer-productivity.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class TrailerProductivityComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'trailerNo', 'bayId', 'unloadingStartTime',
    'unloadingEndTime', 'vehiclesUnloaded', 'totalDuration', 'productivity'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];
  totalRows = 0;

  searchForm!: FormGroup;

  bayOptions: string[] = [
    'Bay-01', 'Bay-02', 'Bay-03', 'Bay-04', 'Bay-05'
  ];

  transporterOptions: string[] = [
    'Fast Logistics',
    'Blue Dart Transport',
    'Express Movers',
    'Prime Carriers'
  ];

  private mockData = [
    {
      trailerNo: 'TRL-001',
      bayId: 'Bay-01',
      transporterName: 'Fast Logistics',
      unloadingStartTime: '2026-01-28T08:30:00',
      unloadingEndTime: '2026-01-28T10:30:00',
      vehiclesUnloaded: 12,
      totalDuration: '02:00',
      productivity: 6.0
    },
    {
      trailerNo: 'TRL-002',
      bayId: 'Bay-02',
      transporterName: 'Blue Dart Transport',
      unloadingStartTime: '2026-01-29T09:45:00',
      unloadingEndTime: '2026-01-29T12:45:00',
      vehiclesUnloaded: 18,
      totalDuration: '03:00',
      productivity: 6.0
    },
    {
      trailerNo: 'TRL-003',
      bayId: 'Bay-03',
      transporterName: 'Express Movers',
      unloadingStartTime: '2026-01-30T07:45:00',
      unloadingEndTime: '2026-01-30T09:15:00',
      vehiclesUnloaded: 10,
      totalDuration: '01:30',
      productivity: 6.67
    },
    {
      trailerNo: 'TRL-004',
      bayId: 'Bay-04',
      transporterName: 'Prime Carriers',
      unloadingStartTime: '2026-01-31T11:30:00',
      unloadingEndTime: '2026-01-31T14:30:00',
      vehiclesUnloaded: 15,
      totalDuration: '03:00',
      productivity: 5.0
    },
    {
      trailerNo: 'TRL-005',
      bayId: 'Bay-01',
      transporterName: 'Fast Logistics',
      unloadingStartTime: '2026-02-01T07:00:00',
      unloadingEndTime: '2026-02-01T08:30:00',
      vehiclesUnloaded: 9,
      totalDuration: '01:30',
      productivity: 6.0
    },
    {
      trailerNo: 'TRL-006',
      bayId: 'Bay-02',
      transporterName: 'Blue Dart Transport',
      unloadingStartTime: '2026-02-03T10:20:00',
      unloadingEndTime: '2026-02-03T12:20:00',
      vehiclesUnloaded: 14,
      totalDuration: '02:00',
      productivity: 7.0
    },
    {
      trailerNo: 'TRL-007',
      bayId: 'Bay-05',
      transporterName: 'Prime Carriers',
      unloadingStartTime: '2026-02-05T08:30:00',
      unloadingEndTime: '2026-02-05T11:30:00',
      vehiclesUnloaded: 16,
      totalDuration: '03:00',
      productivity: 5.33
    },
    {
      trailerNo: 'TRL-008',
      bayId: 'Bay-03',
      transporterName: 'Express Movers',
      unloadingStartTime: '2026-02-07T09:50:00',
      unloadingEndTime: '2026-02-07T11:20:00',
      vehiclesUnloaded: 11,
      totalDuration: '01:30',
      productivity: 7.33
    },
    {
      trailerNo: 'TRL-009',
      bayId: 'Bay-01',
      transporterName: 'Fast Logistics',
      unloadingStartTime: '2026-02-10T06:45:00',
      unloadingEndTime: '2026-02-10T09:45:00',
      vehiclesUnloaded: 20,
      totalDuration: '03:00',
      productivity: 6.67
    },
    {
      trailerNo: 'TRL-010',
      bayId: 'Bay-04',
      transporterName: 'Blue Dart Transport',
      unloadingStartTime: '2026-02-12T13:30:00',
      unloadingEndTime: '2026-02-12T15:00:00',
      vehiclesUnloaded: 8,
      totalDuration: '01:30',
      productivity: 5.33
    },
    {
      trailerNo: 'TRL-011',
      bayId: 'Bay-02',
      transporterName: 'Prime Carriers',
      unloadingStartTime: '2026-02-14T08:45:00',
      unloadingEndTime: '2026-02-14T10:45:00',
      vehiclesUnloaded: 13,
      totalDuration: '02:00',
      productivity: 6.5
    },
    {
      trailerNo: 'TRL-012',
      bayId: 'Bay-05',
      transporterName: 'Express Movers',
      unloadingStartTime: '2026-02-17T12:15:00',
      unloadingEndTime: '2026-02-17T15:15:00',
      vehiclesUnloaded: 17,
      totalDuration: '03:00',
      productivity: 5.67
    },
    {
      trailerNo: 'TRL-013',
      bayId: 'Bay-03',
      transporterName: 'Fast Logistics',
      unloadingStartTime: '2026-02-19T07:25:00',
      unloadingEndTime: '2026-02-19T09:25:00',
      vehiclesUnloaded: 15,
      totalDuration: '02:00',
      productivity: 7.5
    },
    {
      trailerNo: 'TRL-014',
      bayId: 'Bay-01',
      transporterName: 'Blue Dart Transport',
      unloadingStartTime: '2026-02-22T14:30:00',
      unloadingEndTime: '2026-02-22T16:30:00',
      vehiclesUnloaded: 11,
      totalDuration: '02:00',
      productivity: 5.5
    },
    {
      trailerNo: 'TRL-015',
      bayId: 'Bay-04',
      transporterName: 'Prime Carriers',
      unloadingStartTime: '2026-02-25T10:00:00',
      unloadingEndTime: '2026-02-25T13:00:00',
      vehiclesUnloaded: 19,
      totalDuration: '03:00',
      productivity: 6.33
    },
  ];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadMockData();
  }

  private initForms() {
    this.searchForm = this.fb.group({
      fromDate: [null],
      toDate: [null],
      bay: [''],
      transporter: ['']
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private loadMockData() {
    this.dataSource.data = this.mockData;
    this.totalRows = this.mockData.length;
    setTimeout(() => {
      this.dataSource.paginator = this.paginator;
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length = this.totalRows;
    });
  }

  applyFilters() {
    this.currentPage = 0;

    let filtered = [...this.mockData];

    const bay = (this.searchForm.get('bay')?.value || '');
    const transporter = (this.searchForm.get('transporter')?.value || '');
    const fromDate = this.searchForm.get('fromDate')?.value;
    const toDate = this.searchForm.get('toDate')?.value;

    if (bay && bay !== 'All') {
      filtered = filtered.filter(item => item.bayId === bay);
    }

    if (transporter && transporter !== 'All') {
      filtered = filtered.filter(item => item.transporterName === transporter);
    }

    if (fromDate) {
      filtered = filtered.filter(item => new Date(item.unloadingStartTime) >= new Date(fromDate));
    }

    if (toDate) {
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      filtered = filtered.filter(item => new Date(item.unloadingStartTime) <= endOfDay);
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
    this.loadMockData();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
  }
}