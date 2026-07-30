import { Component, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-workflow-notification',
  templateUrl: './workflow-notification.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class WorkflowNotificationComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'workflowNotificationId',
    'workflowNotificationType',
    'workflowInstanceId',
    'name',
    'entityId',
    'stepOrder',
    'stepName',
    'status',
    'actions',
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100];

  searchForm!: FormGroup;

  private destroy$ = new Subject<void>();

  // ── Hardcoded mock data ────────────────────────
  private mockData: any[] = [
    {
      id: 1,
      workflowNotificationId: 'WN-1001',
      workflowNotificationType: 'EMAIL',
      workflowInstanceId: 'WI-5001',
      name: 'Ticket Created Alert',
      entityId: 'ENT-001',
      stepOrder: 1,
      stepName: 'Ticket Created',
      status: { code: 'SENT', name: 'Sent' },
    },
    {
      id: 2,
      workflowNotificationId: 'WN-1002',
      workflowNotificationType: 'SMS',
      workflowInstanceId: 'WI-5002',
      name: 'Payment Review Reminder',
      entityId: 'ENT-002',
      stepOrder: 2,
      stepName: 'Payment Review',
      status: { code: 'FAILED', name: 'Failed' },
    },
    {
      id: 3,
      workflowNotificationId: 'WN-1003',
      workflowNotificationType: 'EMAIL',
      workflowInstanceId: 'WI-5003',
      name: 'Refund Initiated Notification',
      entityId: 'ENT-003',
      stepOrder: 1,
      stepName: 'Refund Initiated',
      status: { code: 'SENT', name: 'Sent' },
    },
    {
      id: 4,
      workflowNotificationId: 'WN-1004',
      workflowNotificationType: 'PUSH',
      workflowInstanceId: 'WI-5004',
      name: 'Escalation Alert',
      entityId: 'ENT-004',
      stepOrder: 2,
      stepName: 'Ticket Escalated',
      status: { code: 'FAILED', name: 'Failed' },
    },
    {
      id: 5,
      workflowNotificationId: 'WN-1005',
      workflowNotificationType: 'EMAIL',
      workflowInstanceId: 'WI-5005',
      name: 'Loan Approval Notice',
      entityId: 'ENT-005',
      stepOrder: 1,
      stepName: 'Credit Check',
      status: { code: 'SENT', name: 'Sent' },
    },
    {
      id: 6,
      workflowNotificationId: 'WN-1006',
      workflowNotificationType: 'SMS',
      workflowInstanceId: 'WI-5006',
      name: 'Vendor Doc Reminder',
      entityId: 'ENT-006',
      stepOrder: 1,
      stepName: 'Document Verification',
      status: { code: 'FAILED', name: 'Failed' },
    },
    {
      id: 7,
      workflowNotificationId: 'WN-1007',
      workflowNotificationType: 'PUSH',
      workflowInstanceId: 'WI-5007',
      name: 'Order Confirmed Alert',
      entityId: 'ENT-007',
      stepOrder: 3,
      stepName: 'Order Confirmed',
      status: { code: 'SENT', name: 'Sent' },
    },
    {
      id: 8,
      workflowNotificationId: 'WN-1008',
      workflowNotificationType: 'EMAIL',
      workflowInstanceId: 'WI-5008',
      name: 'Dispatch Notification',
      entityId: 'ENT-008',
      stepOrder: 4,
      stepName: 'Dispatch',
      status: { code: 'FAILED', name: 'Failed' },
    },
  ];

  private filteredData: any[] = [];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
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
  //  Load Data (mock)
  // ────────────────────────────────────────────────

  loadData(): void {
    const q = this.searchForm.get('searchQuery')?.value?.trim()?.toLowerCase();
    const statusVal = this.searchForm.get('statusFilter')?.value;

    this.filteredData = this.mockData.filter(item => {
      const matchQuery = !q ||
        item.workflowNotificationId?.toLowerCase().includes(q) ||
        item.workflowNotificationType?.toLowerCase().includes(q) ||
        item.workflowInstanceId?.toLowerCase().includes(q) ||
        item.name?.toLowerCase().includes(q) ||
        item.entityId?.toLowerCase().includes(q) ||
        item.stepName?.toLowerCase().includes(q);

      const matchStatus = !statusVal || item.status?.code === statusVal;

      return matchQuery && matchStatus;
    });

    this.totalRows = this.filteredData.length;

    const start = this.currentPage * this.pageSize;
    this.dataSource.data = this.filteredData.slice(start, start + this.pageSize);

    setTimeout(() => {
      if (this.paginator) {
        this.paginator.pageIndex = this.currentPage;
        this.paginator.length = this.totalRows;
      }
    });
  }

  // ────────────────────────────────────────────────
  //  Actions
  // ────────────────────────────────────────────────

  resendNotification(element: any): void {
    // TODO: wire up to backend resend endpoint
    console.log('Resending notification for:', element.workflowNotificationId);

    // Simulate success — update mock data locally
    const idx = this.mockData.findIndex(r => r.id === element.id);
    if (idx !== -1) {
      this.mockData[idx].status = { code: 'SENT', name: 'Sent' };
    }
    this.loadData();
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
} 