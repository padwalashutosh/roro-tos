import { Component, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { DriverVehicleAssignmentService } from 'src/app/services/driver-vehicle-assignment.service';

@Component({
  selector: 'app-driver-vehicle-assignment',
  templateUrl: './driver-vehicle-assignment.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class DriverVehicleAssignmentComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'driver',
    'vin',
    'slotCode',
    'zoneName',
    'startTime',
    'endTime',
    'assignmentStatus',
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  // Summary counts
  totalCount = 0;
  assignedCount = 0;
  inProgressCount = 0;
  completedCount = 0;

  zones: any[] = [];
  statuses: any[] = [];

  searchForm!: FormGroup;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private assignmentService: DriverVehicleAssignmentService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadData();
    this.loadZones();
    this.loadStatuses();

    // Search query — debounced
    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    // Status filter
    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    // Zone filter
    this.searchForm.get('zoneFilter')?.valueChanges
      .pipe(distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    // Start Date — fires API call immediately on selection
    this.searchForm.get('startDate')?.valueChanges
      .pipe(distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    // End Date — fires API call immediately on selection
    this.searchForm.get('endDate')?.valueChanges
      .pipe(distinctUntilChanged(), takeUntil(this.destroy$))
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
    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
      zoneFilter: [''],
      startDate: [null],
      endDate: [null],
    });
  }

  // ────────────────────────────────────────────────
  //  Lookups
  // ────────────────────────────────────────────────

  loadStatuses(): void {
    this.assignmentService.getStatusByTypeCode('DRIVER_ASSIGNMENT_STATUS').subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.statuses = res.data?.configurationDataSets || [];
        }
      },
      error: (err) => console.error('Error loading statuses:', err)
    });
  }

  loadZones(): void {
    this.assignmentService.getAllZones().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.zones = res.dataList || [];
        }
      },
      error: (err) => console.error('Error loading zones:', err)
    });
  }

  // ────────────────────────────────────────────────
  //  Load Data
  // ────────────────────────────────────────────────

  loadData(): void {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    const q = this.searchForm.get('searchQuery')?.value?.trim();
    if (q) request.query = q;

    const statusId = this.searchForm.get('statusFilter')?.value;
    if (statusId) request.driverAssignmentStatus = statusId;

    const zoneId = this.searchForm.get('zoneFilter')?.value;
    if (zoneId) request.zoneId = zoneId;

    const startDate = this.searchForm.get('startDate')?.value;
    if (startDate) request.startDate = this.formatDateForApi(startDate);

    const endDate = this.searchForm.get('endDate')?.value;
    if (endDate) request.endDate = this.formatDateForApi(endDate);

    this.assignmentService.searchAssignments(request).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          const list: any[] = res.dataList || [];
          this.dataSource.data = list;
          this.totalRows = res.pageData?.totalElements || 0;

          this.totalCount = this.totalRows;
          this.assignedCount = list.filter(r => r.driverAssignmentStatus?.code === 'ASSIGNED').length;
          this.inProgressCount = list.filter(r => r.driverAssignmentStatus?.code === 'IN_PROGRESS').length;
          this.completedCount = list.filter(r => r.driverAssignmentStatus?.code === 'COMPLETED').length;

          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = this.totalRows;
          });
        } else {
          this.dataSource.data = [];
          this.totalRows = 0;
          this.totalCount = this.assignedCount = this.inProgressCount = this.completedCount = 0;
        }
      },
      error: (err) => console.error('Error loading driver assignments:', err)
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
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({
      searchQuery: '',
      statusFilter: '',
      zoneFilter: '',
      startDate: null,
      endDate: null,
    });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-IN');
  }

  /**
   * Formats a Date object (from mat-datepicker) to "YYYY-MM-DD" for the API.
   * Adjust the format string if your backend expects a different format.
   */
  formatDateForApi(date: Date | string | null): string | null {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`; // e.g. "2025-04-28"
  }

  getStatusClass(code: string): string {
    switch (code) {
      case 'ASSIGNED':    return 'status-registered';
      case 'IN_PROGRESS': return 'status-inprogress';
      case 'COMPLETED':   return 'status-completed';
      case 'CANCELLED':   return 'status-cancelled';
      default:            return '';
    }
  }
}