import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-trailer-turnaround-time',
  templateUrl: './trailer-turnaround-time.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class TrailerTurnaroundTimeComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'trailerNo', 'transporterName', 'appointmentId',
    'gateEntryTime', 'unloadingStartTime', 'unloadingEndTime',
    'gateExitTime', 'totalTAT', 'delayReason', 'status'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];
  totalRows = 0;

  searchForm!: FormGroup;

  transporterOptions: string[] = [
    'Fast Logistics',
    'Blue Dart Transport',
    'Express Movers',
    'Prime Carriers'
  ];

  operationTypeOptions: string[] = [
    'Inbound',
    'Outbound',
    'Transfer'
  ];

  private mockData = [
    {
      trailerNo: 'TRL-001',
      transporterName: 'Fast Logistics',
      appointmentId: 'APT-2026-0101',
      gateEntryTime: '2026-01-28T08:00:00',
      unloadingStartTime: '2026-01-28T08:30:00',
      unloadingEndTime: '2026-01-28T10:15:00',
      gateExitTime: '2026-01-28T10:45:00',
      totalTAT: '02:45',
      delayReason: '',
      status: 'Completed',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-002',
      transporterName: 'Blue Dart Transport',
      appointmentId: 'APT-2026-0102',
      gateEntryTime: '2026-01-29T09:00:00',
      unloadingStartTime: '2026-01-29T09:45:00',
      unloadingEndTime: '2026-01-29T12:30:00',
      gateExitTime: '2026-01-29T13:00:00',
      totalTAT: '04:00',
      delayReason: 'Dock unavailable',
      status: 'Delayed',
      operationType: 'Outbound'
    },
    {
      trailerNo: 'TRL-003',
      transporterName: 'Express Movers',
      appointmentId: 'APT-2026-0103',
      gateEntryTime: '2026-01-30T07:15:00',
      unloadingStartTime: '2026-01-30T07:45:00',
      unloadingEndTime: '2026-01-30T09:00:00',
      gateExitTime: '2026-01-30T09:20:00',
      totalTAT: '02:05',
      delayReason: '',
      status: 'Completed',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-004',
      transporterName: 'Prime Carriers',
      appointmentId: 'APT-2026-0104',
      gateEntryTime: '2026-01-31T11:00:00',
      unloadingStartTime: '2026-01-31T11:30:00',
      unloadingEndTime: '2026-01-31T14:00:00',
      gateExitTime: '2026-01-31T14:30:00',
      totalTAT: '03:30',
      delayReason: 'Manpower shortage',
      status: 'Delayed',
      operationType: 'Transfer'
    },
    {
      trailerNo: 'TRL-005',
      transporterName: 'Fast Logistics',
      appointmentId: 'APT-2026-0105',
      gateEntryTime: '2026-02-01T06:30:00',
      unloadingStartTime: '2026-02-01T07:00:00',
      unloadingEndTime: '2026-02-01T08:30:00',
      gateExitTime: '2026-02-01T08:50:00',
      totalTAT: '02:20',
      delayReason: '',
      status: 'In Progress',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-006',
      transporterName: 'Blue Dart Transport',
      appointmentId: 'APT-2026-0106',
      gateEntryTime: '2026-02-03T10:00:00',
      unloadingStartTime: '2026-02-03T10:20:00',
      unloadingEndTime: '2026-02-03T12:00:00',
      gateExitTime: '2026-02-03T12:25:00',
      totalTAT: '02:25',
      delayReason: '',
      status: 'Completed',
      operationType: 'Outbound'
    },
    {
      trailerNo: 'TRL-007',
      transporterName: 'Prime Carriers',
      appointmentId: 'APT-2026-0107',
      gateEntryTime: '2026-02-05T07:45:00',
      unloadingStartTime: '2026-02-05T08:30:00',
      unloadingEndTime: '2026-02-05T11:45:00',
      gateExitTime: '2026-02-05T12:10:00',
      totalTAT: '04:25',
      delayReason: 'Equipment breakdown',
      status: 'Delayed',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-008',
      transporterName: 'Express Movers',
      appointmentId: 'APT-2026-0108',
      gateEntryTime: '2026-02-07T09:30:00',
      unloadingStartTime: '2026-02-07T09:50:00',
      unloadingEndTime: '2026-02-07T11:10:00',
      gateExitTime: '2026-02-07T11:30:00',
      totalTAT: '02:00',
      delayReason: '',
      status: 'Completed',
      operationType: 'Transfer'
    },
    {
      trailerNo: 'TRL-009',
      transporterName: 'Fast Logistics',
      appointmentId: 'APT-2026-0109',
      gateEntryTime: '2026-02-10T06:00:00',
      unloadingStartTime: '2026-02-10T06:45:00',
      unloadingEndTime: '2026-02-10T09:30:00',
      gateExitTime: '2026-02-10T09:55:00',
      totalTAT: '03:55',
      delayReason: 'Traffic delay at gate',
      status: 'Delayed',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-010',
      transporterName: 'Blue Dart Transport',
      appointmentId: 'APT-2026-0110',
      gateEntryTime: '2026-02-12T13:00:00',
      unloadingStartTime: '2026-02-12T13:30:00',
      unloadingEndTime: '2026-02-12T15:00:00',
      gateExitTime: '2026-02-12T15:20:00',
      totalTAT: '02:20',
      delayReason: '',
      status: 'Completed',
      operationType: 'Outbound'
    },
    {
      trailerNo: 'TRL-011',
      transporterName: 'Prime Carriers',
      appointmentId: 'APT-2026-0111',
      gateEntryTime: '2026-02-14T08:15:00',
      unloadingStartTime: '2026-02-14T08:45:00',
      unloadingEndTime: '2026-02-14T10:30:00',
      gateExitTime: '2026-02-14T10:50:00',
      totalTAT: '02:35',
      delayReason: '',
      status: 'Completed',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-012',
      transporterName: 'Express Movers',
      appointmentId: 'APT-2026-0112',
      gateEntryTime: '2026-02-17T11:30:00',
      unloadingStartTime: '2026-02-17T12:15:00',
      unloadingEndTime: '2026-02-17T15:00:00',
      gateExitTime: '2026-02-17T15:30:00',
      totalTAT: '04:00',
      delayReason: 'Documentation mismatch',
      status: 'Delayed',
      operationType: 'Transfer'
    },
    {
      trailerNo: 'TRL-013',
      transporterName: 'Fast Logistics',
      appointmentId: 'APT-2026-0113',
      gateEntryTime: '2026-02-19T07:00:00',
      unloadingStartTime: '2026-02-19T07:25:00',
      unloadingEndTime: '2026-02-19T08:55:00',
      gateExitTime: '2026-02-19T09:10:00',
      totalTAT: '02:10',
      delayReason: '',
      status: 'Completed',
      operationType: 'Outbound'
    },
    {
      trailerNo: 'TRL-014',
      transporterName: 'Blue Dart Transport',
      appointmentId: 'APT-2026-0114',
      gateEntryTime: '2026-02-22T14:00:00',
      unloadingStartTime: '2026-02-22T14:30:00',
      unloadingEndTime: '2026-02-22T16:45:00',
      gateExitTime: '2026-02-22T17:05:00',
      totalTAT: '03:05',
      delayReason: '',
      status: 'In Progress',
      operationType: 'Inbound'
    },
    {
      trailerNo: 'TRL-015',
      transporterName: 'Prime Carriers',
      appointmentId: 'APT-2026-0115',
      gateEntryTime: '2026-02-25T09:00:00',
      unloadingStartTime: '2026-02-25T10:00:00',
      unloadingEndTime: '2026-02-25T13:30:00',
      gateExitTime: '2026-02-25T14:00:00',
      totalTAT: '05:00',
      delayReason: 'Crane malfunction',
      status: 'Delayed',
      operationType: 'Transfer'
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
      transporter: [''],
      trailerNo: [''],
      operationType: ['']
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

    const trailerNo = (this.searchForm.get('trailerNo')?.value || '').toLowerCase().trim();
    const transporter = (this.searchForm.get('transporter')?.value || '');
    const operationType = (this.searchForm.get('operationType')?.value || '');
    const fromDate = this.searchForm.get('fromDate')?.value;
    const toDate = this.searchForm.get('toDate')?.value;

    if (trailerNo) {
      filtered = filtered.filter(item =>
        item.trailerNo.toLowerCase().includes(trailerNo)
      );
    }

    if (transporter && transporter !== 'All') {
      filtered = filtered.filter(item => item.transporterName === transporter);
    }

    if (operationType && operationType !== 'All') {
      filtered = filtered.filter(item => item.operationType === operationType);
    }

    if (fromDate) {
      filtered = filtered.filter(item => new Date(item.gateEntryTime) >= new Date(fromDate));
    }

    if (toDate) {
      const endOfDay = new Date(toDate);
      endOfDay.setHours(23, 59, 59, 999);
      filtered = filtered.filter(item => new Date(item.gateEntryTime) <= endOfDay);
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