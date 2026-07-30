import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { WorkflowStepService } from 'src/app/services/workflow-step.service';
import { WorkflowStepsDto } from 'src/app/interface/request/workflowStepsDto';
import { WorkFlowDefinitionDto } from 'src/app/interface/request/workFlowDefinitionDto';

@Component({
  selector: 'app-workflow-step',
  templateUrl: './workflow-step.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class WorkflowStepComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'workflowDefinition',
    'stepOrder',
    'stepName',
    'role',
    'finalApprover',
    'assignmentMode',
    'actions'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedStepId: number | null = null;

  workflowStepForm: FormGroup;
  searchForm: FormGroup;

  // DTO instances — used only when building payloads (same as shiftDto in ShiftMasterComponent)
  workflowStepsDto: WorkflowStepsDto = new WorkflowStepsDto();
  workFlowDefinitionDto: WorkFlowDefinitionDto = new WorkFlowDefinitionDto();

  // Dropdown data lists
  workflowDefinitionList: any[] = [];
  roleList: any[] = [];

  // assignmentMode: 1 = Role, 2 = User (as backend expects)
  assignmentModeOptions = [
    { value: 1, label: 'Role' },
    { value: 2, label: 'User' }
  ];

  constructor(
    private fb: FormBuilder,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private workflowStepService: WorkflowStepService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadDropdownData();
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('roleFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  // ─── Forms ────────────────────────────────────────────────────────────────

  private initForms(): void {
    this.workflowStepForm = this.fb.group({
      // Workflow Definition popup: display (shown in input) + id (sent in payload)
      workflowDefinitionDisplay: ['', Validators.required],
      workFlowDefinitionId: [null, Validators.required],

      stepOrder: [null, [Validators.required, Validators.min(1)]],
      stepName: ['', Validators.required],

      // Role popup: display (shown in input) + id (sent in payload as roleId)
      roleDisplay: ['', Validators.required],
      roleId: [null, Validators.required],

      // Final Approver popup: display ('Yes'/'No') + value (true/false → isFinalApprover)
      finalApproverDisplay: ['', Validators.required],
      isFinalApprover: [null, Validators.required],

      // Assignment Mode popup: display ('Role'/'User') + value (1/2 → assignmentMode)
      assignmentModeDisplay: ['', Validators.required],
      assignmentMode: [null, Validators.required],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      roleFilter: ['']
    });
  }

  get f() {
    return this.workflowStepForm.controls;
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  // ─── Load Dropdowns ───────────────────────────────────────────────────────

  loadDropdownData(): void {
    this.workflowStepService.getAllWorkflowDefinitions().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.workflowDefinitionList = res.dataList || [];
        }
      },
      error: (error) => console.error('Error loading workflow definitions:', error)
    });

    this.workflowStepService.getAllRoles().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.roleList = res.data?.content || [];
        }
      },
      error: (error) => console.error('Error loading roles:', error)
    });
  }

  // ─── Popup: Workflow Definition ───────────────────────────────────────────

  async openWorkflowDefinitionPopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Workflow Definition',
      data: this.workflowDefinitionList,
      displayFields: ['name', 'entityType'],
      columnHeaders: { name: 'Workflow Name', entityType: 'Entity Type' },
      valueField: 'workFlowDefinitionId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.workflowStepForm.get('workflowDefinitionDisplay').setValue(selected.name);
      this.workflowStepForm.get('workFlowDefinitionId').setValue(selected.workFlowDefinitionId);
    }
  }

  clearWorkflowDefinition(): void {
    this.workflowStepForm.get('workflowDefinitionDisplay').reset();
    this.workflowStepForm.get('workFlowDefinitionId').reset();
  }

  // ─── Popup: Role ──────────────────────────────────────────────────────────

  async openRolePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Role',
      data: this.roleList,
      displayFields: ['userRoleName'],
      columnHeaders: { userRoleName: 'Role Name' },
      valueField: 'userRoleId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.workflowStepForm.get('roleDisplay').setValue(selected.userRoleName);
      this.workflowStepForm.get('roleId').setValue(selected.userRoleId);
    }
  }

  clearRole(): void {
    this.workflowStepForm.get('roleDisplay').reset();
    this.workflowStepForm.get('roleId').reset();
  }

  // ─── Popup: Final Approver ────────────────────────────────────────────────

  async openFinalApproverPopup(): Promise<void> {
    const options = [
      { label: 'Yes', value: true },
      { label: 'No', value: false }
    ];

    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Final Approver',
      data: options,
      displayFields: ['label'],
      columnHeaders: { label: 'Final Approver' },
      valueField: 'value',
      width: 400,
      allowOutsideClick: false,
    });

    if (selected !== null && selected !== undefined) {
      this.workflowStepForm.get('finalApproverDisplay').setValue(selected.label);
      this.workflowStepForm.get('isFinalApprover').setValue(selected.value);
    }
  }

  clearFinalApprover(): void {
    this.workflowStepForm.get('finalApproverDisplay').reset();
    this.workflowStepForm.get('isFinalApprover').reset();
  }

  // ─── Popup: Assignment Mode ───────────────────────────────────────────────

  async openAssignmentModePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Assignment Mode',
      data: this.assignmentModeOptions,
      displayFields: ['label'],
      columnHeaders: { label: 'Mode' },
      valueField: 'value',
      width: 400,
      allowOutsideClick: false,
    });

    if (selected !== null && selected !== undefined) {
      this.workflowStepForm.get('assignmentModeDisplay').setValue(selected.label);
      this.workflowStepForm.get('assignmentMode').setValue(selected.value);
    }
  }

  clearAssignmentMode(): void {
    this.workflowStepForm.get('assignmentModeDisplay').reset();
    this.workflowStepForm.get('assignmentMode').reset();
  }

  // ─── Load Table Data ──────────────────────────────────────────────────────

  loadData(): void {
    const filterDto: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    filterDto.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());
    filterDto.roleName = this.getValidValue(this.searchForm.get('roleFilter')?.value);

    this.workflowStepService.searchWorkflowSteps(filterDto).subscribe({
      next: (response) => {
        this.dataSource = new MatTableDataSource();
        if (response.status === 'OK') {
          this.dataSource = new MatTableDataSource(response.dataList || []);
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
          title: 'Error loading workflow steps',
          text: error?.message || 'Unexpected error',
          allowOutsideClick: false
        });
      }
    });
  }

  // ─── Build Payload (DTO used here — same as onSaveShiftCommonData in ShiftMasterComponent) ──

  private buildPayload(): void {
    // Reset DTO instances before populating
    this.workflowStepsDto = new WorkflowStepsDto();
    this.workFlowDefinitionDto = new WorkFlowDefinitionDto();

    // Populate WorkFlowDefinitionDto with just the id (backend resolves the rest)
    this.workFlowDefinitionDto.workFlowDefinitionId = this.f['workFlowDefinitionId'].value;

    // Populate WorkflowStepsDto fields
    this.workflowStepsDto.stepName = this.f['stepName'].value || '';
    this.workflowStepsDto.stepOrder = this.f['stepOrder'].value;
    this.workflowStepsDto.roleId = this.f['roleId'].value;
    this.workflowStepsDto.isFinalApprover = this.f['isFinalApprover'].value;
    this.workflowStepsDto.assignmentMode = this.f['assignmentMode'].value; // 1 = Role, 2 = User
    this.workflowStepsDto.workflowDefinition = this.workFlowDefinitionDto;
  }

  // ─── Save / Update ────────────────────────────────────────────────────────

  saveWorkflowStep(): void {
    if (this.workflowStepForm.invalid) {
      this.workflowStepForm.markAllAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Missing Information',
        text: 'Please fill all required fields marked in red.',
        position: 'top',
        confirmButtonText: 'OK',
        allowOutsideClick: false,
      });
      return;
    }

    // Build the DTO payload (same pattern as onSaveShiftCommonData)
    this.buildPayload();

    if (this.isEditMode && this.selectedStepId !== null) {
      // Attach id and call update
      this.workflowStepsDto.workFlowStepsId = this.selectedStepId;

      this.workflowStepService.updateWorkflowStep(this.workflowStepsDto).subscribe({
        next: (res) => {
          if (res.status === 'OK') {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: res.message || 'Workflow step updated successfully!',
              allowOutsideClick: false,
            }).then(() => {
              this.closeForm();
              this.loadData();
            });
          } else {
            Swal.fire({
              position: 'top',
              icon: 'error',
              title: 'Error',
              text: res.message || 'Failed to update workflow step.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Update Error:', error);
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error updating workflow step',
            text: error.message || 'An unexpected error occurred',
            allowOutsideClick: false,
          });
        }
      });
    } else {
      this.workflowStepService.addWorkflowStep(this.workflowStepsDto).subscribe({
        next: (res) => {
          if (res.status === 'OK' || res.status === 'CREATED') {
            Swal.fire({
              position: 'top',
              icon: 'success',
              title: 'Success',
              text: res.message || 'Workflow step added successfully!',
              allowOutsideClick: false,
            }).then(() => {
              this.closeForm();
              this.loadData();
            });
          } else {
            Swal.fire({
              position: 'top',
              icon: 'error',
              title: 'Error',
              text: res.message || 'Failed to add workflow step.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => {
          console.error('Add Error:', error);
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error adding workflow step',
            text: error.message || 'An unexpected error occurred',
            allowOutsideClick: false,
          });
        }
      });
    }
  }

  // ─── Edit ─────────────────────────────────────────────────────────────────

  editForm(element: any): void {
    this.isEditMode = true;
    this.selectedStepId = element.workFlowStepsId;

    const assignmentModeOption = this.assignmentModeOptions
      .find(o => o.value === element.assignmentMode);

    this.workflowStepForm.patchValue({
      workflowDefinitionDisplay: element.workflowDefinition?.name || '',
      workFlowDefinitionId: element.workflowDefinition?.workFlowDefinitionId || null,
      stepOrder: element.stepOrder,
      stepName: element.stepName,
      roleDisplay: element.roleName || '',
      roleId: element.roleId || null,
      finalApproverDisplay: element.isFinalApprover ? 'Yes' : 'No',
      isFinalApprover: element.isFinalApprover,
      assignmentModeDisplay: assignmentModeOption?.label || '',
      assignmentMode: element.assignmentMode,
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─── Delete ───────────────────────────────────────────────────────────────

  deleteWorkflowStep(element: any): void {
    const stepId = element.workFlowStepsId;

    if (!stepId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Workflow Step ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are You Sure?',
      text: 'Do you want to delete this Workflow Step?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.workflowStepService.deleteWorkflowStep(stepId).subscribe({
          next: (response) => {
            const totalItemsAfterDelete = this.paginator.length - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.paginator.pageSize) - 1;

            if (this.paginator.pageIndex > lastPageIndex) {
              this.currentPage = lastPageIndex;
            }

            Swal.fire({
              icon: 'success',
              title: 'Success',
              text: response.message || 'Workflow step deleted successfully!',
              allowOutsideClick: false,
            }).then(() => {
              this.loadData();
            });
          },
          error: (error) => {
            console.error('Delete Error:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting workflow step',
              text: error.message || 'Unexpected error',
              allowOutsideClick: false,
            });
          }
        });
      }
    });
  }

  // ─── Filter / Pagination ──────────────────────────────────────────────────

  applyFilter(): void {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchForm.get('roleFilter')?.setValue('');
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  // ─── Close / Reset Form ───────────────────────────────────────────────────

  closeForm(): void {
    this.workflowStepForm.reset();
    this.isEditMode = false;
    this.selectedStepId = null;
  }
}