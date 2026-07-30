import { Component, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SlotAllocationService } from 'src/app/services/slot-allocation.service';

@Component({
  selector: 'app-slot-allocation',
  templateUrl: './slot-allocation.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class SlotAllocationComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno', 'vin', 'slotCode', 'zoneName',
    'entryTime', 'exitTime', 'slotStatus',
  ];

  dataSource     = new MatTableDataSource<any>([]);
  totalRows      = 0;
  pageSize       = 10;
  currentPage    = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  // Summary counts
  totalCount      = 0;
  inProgressCount = 0;
  allocatedCount  = 0;
  completedCount  = 0;

  // ── Dynamic status list from API ──────────────────────────────
  slotAllocationStatusList: any[] = [];

  searchForm!: FormGroup;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private slotAllocationService: SlotAllocationService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadSlotAllocationStatuses();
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
  //  Load Status Dropdown from API
  // ────────────────────────────────────────────────

  private loadSlotAllocationStatuses(): void {
    this.slotAllocationService.getSlotAllocationStatuses().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.slotAllocationStatusList =
            res.data?.configurationDataSets?.filter((s: any) => s.status && !s.isDeleted) || [];
        }
      },
      error: (err) => console.error('Error loading slot allocation statuses:', err)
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

    // ✅ Send configurationDataId as allocationStatus (not code string)
    const statusVal = this.searchForm.get('statusFilter')?.value;
    if (statusVal) request.allocationStatus = Number(statusVal);

    this.slotAllocationService.searchSlotAllocations(request).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          const list: any[] = res.dataList || [];
          this.dataSource.data = list;
          this.totalRows = res.pageData?.totalElements || 0;

          this.totalCount      = this.totalRows;
          this.allocatedCount  = list.filter(r => r.slotStatus?.code === 'ALLOCATED').length;
          this.inProgressCount = list.filter(r => r.slotStatus?.code === 'IN_PROGRESS').length;
          this.completedCount  = list.filter(r => r.slotStatus?.code === 'COMPLETED').length;

          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = this.totalRows;
          });
        } else {
          this.dataSource.data = [];
          this.totalRows = 0;
          this.totalCount = this.allocatedCount = this.inProgressCount = this.completedCount = 0;
        }
      },
      error: (err) => console.error('Error loading slot allocations:', err)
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

  formatDateTime(dateStr: string): string {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? dateStr : d.toLocaleString('en-IN');
  }

  getStatusClass(code: string): string {
    switch (code) {
      case 'ALLOCATED':   return 'status-badge status-allocated';
      case 'IN_PROGRESS': return 'status-badge status-inprogress';
      case 'COMPLETED':   return 'status-badge status-completed';
      default:            return 'status-badge';
    }
  }
}