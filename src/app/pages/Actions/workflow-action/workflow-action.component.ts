import { Component, OnInit, OnDestroy, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { WorkflowActionService } from 'src/app/services/workflow-action.service';
import { WorkflowActionDto } from 'src/app/interface/request/workflowActionDto';
import { WorkflowInstanceDto } from 'src/app/interface/request/workflowInstanceDto';
import { WorkflowStepsDto } from 'src/app/interface/request/workflowStepsDto';

// WorkFlowStatusEnum: CREATED(1), IN_PROGRESS(2), APPROVED(3), REJECTED(4)
export enum WorkFlowStatusEnum {
  CREATED = 1,
  IN_PROGRESS = 2,
  APPROVED = 3,
  REJECTED = 4,
}



@Component({
  selector: 'app-workflow-action',
  templateUrl: './workflow-action.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class WorkflowActionComponent implements OnInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  // ── View toggle ────────────────────────────────
  showEditView = false;
  selectedRecord: any = null;

  // ── Table columns ──────────────────────────────
  displayedColumns: string[] = [
    'srno',
    'workflowName',
    'stepName',
    'stepOrder',
    'entityId',
    'entityType',
    'createdBy',
    'status',
    'actions',
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  // ── Summary counts ─────────────────────────────
  totalCount = 0;
  createdCount = 0;
  inProgressCount = 0;
  approvedCount = 0;
  rejectedCount = 0;

  searchForm!: FormGroup;
  actionEditForm!: FormGroup;

  // DTO instances — used only when building payloads
  workflowActionDto: WorkflowActionDto = new WorkflowActionDto();
  workflowInstanceDto: WorkflowInstanceDto = new WorkflowInstanceDto();
  workflowStepsDto: WorkflowStepsDto = new WorkflowStepsDto();

  // Status options for filter dropdown (matches WorkFlowStatusEnum)
  statusOptions = [
    { value: WorkFlowStatusEnum.CREATED, label: 'Created' },
    { value: WorkFlowStatusEnum.IN_PROGRESS, label: 'In Progress' },
    { value: WorkFlowStatusEnum.APPROVED, label: 'Approved' },
    { value: WorkFlowStatusEnum.REJECTED, label: 'Rejected' },
  ];

  // Action options for edit form (action sent in payload — same numeric enum)
  actionOptions = [
    { value: WorkFlowStatusEnum.APPROVED, label: 'Approve' },
    { value: WorkFlowStatusEnum.REJECTED, label: 'Reject' },
  ];

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private workflowActionService: WorkflowActionService,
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

  // ─── Forms ────────────────────────────────────────────────────────────────

  private initForms(): void {
    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
    });

    this.actionEditForm = this.fb.group({
      // Display-only fields (disabled)
      workflowName: [{ value: '', disabled: true }],
      stepOrder: [{ value: '', disabled: true }],
      stepName: [{ value: '', disabled: true }],
      entityId: [{ value: '', disabled: true }],
      entityType: [{ value: '', disabled: true }],
      createdBy: [{ value: '', disabled: true }],

      // Editable fields
      action: [null, Validators.required],
      comments: [''],
    });
  }

  get f() {
    return this.actionEditForm.controls;
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  // ─── Status Helpers ───────────────────────────────────────────────────────

  getStatusLabel(statusCode: number): string {
    const found = this.statusOptions.find(s => s.value === statusCode);
    return found ? found.label : '—';
  }

  // Edit is enabled only for CREATED(1) and IN_PROGRESS(2)
  isEditable(element: any): boolean {
    return element.workFlowStatus === WorkFlowStatusEnum.CREATED ||
      element.workFlowStatus === WorkFlowStatusEnum.IN_PROGRESS;
  }

  // ─── Load Table Data ──────────────────────────────────────────────────────

  loadData(): void {
    const filterDto: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    filterDto.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());
    filterDto.workFlowStatus = this.getValidValue(this.searchForm.get('statusFilter')?.value);

    this.workflowActionService.searchWorkflowInstances(filterDto).subscribe({
      next: (response) => {
        this.dataSource = new MatTableDataSource();
        if (response.status === 'OK') {
          const list = response.dataList || [];
          this.dataSource = new MatTableDataSource(list);

          // Summary counts from current page data
          this.totalCount = response.pageData?.totalElements || 0;
          this.createdCount = list.filter((r: any) => r.workFlowStatus === WorkFlowStatusEnum.CREATED).length;
          this.inProgressCount = list.filter((r: any) => r.workFlowStatus === WorkFlowStatusEnum.IN_PROGRESS).length;
          this.approvedCount = list.filter((r: any) => r.workFlowStatus === WorkFlowStatusEnum.APPROVED).length;
          this.rejectedCount = list.filter((r: any) => r.workFlowStatus === WorkFlowStatusEnum.REJECTED).length;

          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.pageData?.totalElements || 0;
          });
        } else {
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
        }
      },
      error: (error) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading workflow instances',
          text: error?.message || 'Unexpected error',
          allowOutsideClick: false,
        });
      }
    });
  }

  // ─── Build Payload ────────────────────────────────────────────────────────

  private buildPayload(): void {
    // Reset DTO instances before populating
    this.workflowActionDto = new WorkflowActionDto();
    this.workflowInstanceDto = new WorkflowInstanceDto();
    this.workflowStepsDto = new WorkflowStepsDto();

    // Populate WorkflowInstanceDto with just the id (backend resolves the rest)
    this.workflowInstanceDto.workflowInstanceId = this.selectedRecord.workflowInstanceId;

    // Populate WorkflowStepsDto with just the id
    this.workflowStepsDto.workFlowStepsId = this.selectedRecord.currentStep?.workFlowStepsId;

    // Populate WorkflowActionDto
    this.workflowActionDto.action = this.f['action'].value;
    this.workflowActionDto.comments = this.f['comments'].value || '';
    this.workflowActionDto.workflowInstance = this.workflowInstanceDto;
    this.workflowActionDto.workflowStep = this.workflowStepsDto;
  }

  // ─── Edit View ────────────────────────────────────────────────────────────

  editRecord(element: any): void {
    this.selectedRecord = element;

    this.actionEditForm.patchValue({
      workflowName: element.workflow?.name || '',
      stepOrder: element.currentStep?.stepOrder ?? '',
      stepName: element.currentStep?.stepName || '',
      entityId: element.entityId || '',
      entityType: element.entityType || '',
      createdBy: element.createdBy
        ? `${element.createdBy.firstName} ${element.createdBy.lastName}`
        : '',
      action:  null,
      comments: element.reason || '',
    });

    this.showEditView = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─── Save (Process Action) ────────────────────────────────────────────────

  saveEdit(): void {
   this.actionEditForm.markAllAsTouched();
  
  if (this.actionEditForm.invalid) {
    return;
  }
    // Build the DTO payload
    this.buildPayload();

    this.workflowActionService.processWorkflowAction(this.workflowActionDto).subscribe({
      next: (res) => {
        if (res.status === 'OK' || res.status === 'CREATED') {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: 'Success',
            text: res.message || 'Workflow action processed successfully!',
            allowOutsideClick: false,
          }).then(() => {
            this.cancelEdit();
          });
        } else {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error',
            text: res.message || 'Failed to process workflow action.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        console.error('Process Action Error:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error processing workflow action',
          text: error.message || 'An unexpected error occurred',
          allowOutsideClick: false,
        });
      }
    });
  }

  cancelEdit(): void {
    this.showEditView = false;
    this.selectedRecord = null;
    this.actionEditForm.reset();
    this.loadData();
  }

  // ─── Filter / Pagination ──────────────────────────────────────────────────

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