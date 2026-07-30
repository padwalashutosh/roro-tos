import { Component, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { VesselVehicleDriverAssignmentService } from 'src/app/services/vessel-vehicle-driver-assignment.service';

@Component({
  selector: 'app-vessel-vehicle-driver-assignment',
  templateUrl: './vessel-vehicle-driver-assignment.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class VesselVehicleDriverAssignmentComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'driver',
    'vin',
    'make',
    'model',
    'vessel',
    'movementCategory',
    'shift',
    'dutyDate',
    'startTime',
    'endTime',
    'assignmentStatus',
    'isActive',
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  // Summary counts
  totalCount = 0;
  completedCount = 0;
  inProgressCount = 0;
  assignedCount = 0;


  searchForm!: FormGroup;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private assignmentService: VesselVehicleDriverAssignmentService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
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

    const status = this.searchForm.get('statusFilter')?.value;
    if (status !== '' && status !== null && status !== undefined) {
      request.status = status === 'true';
    }

    this.assignmentService.searchAssignments(request).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          const list: any[] = res.dataList || [];
          this.dataSource.data = list;
          this.totalRows = res.pageData?.totalElements || 0;

          // ── Summary counts based on assignmentStatus.code ──
          this.totalCount = this.totalRows;
          this.assignedCount = list.filter(r => r.assignmentStatus?.code === 'ASSIGNED').length;
          this.inProgressCount = list.filter(r => r.assignmentStatus?.code === 'IN_PROGRESS').length;
          this.completedCount = list.filter(r => r.assignmentStatus?.code === 'COMPLETED').length;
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
      error: (err) => console.error('Error loading vessel vehicle driver assignments:', err)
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
    this.searchForm.patchValue({ searchQuery: '', statusFilter: '' });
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
}