import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-workflow-defination',
  templateUrl: './workflow-defination.component.html',
})
export class WorkflowDefinationComponent implements OnInit {

  workflowForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedId: number | null = null;

  displayedColumns = [
    'srno',
    'workflowId',
    'workflowName',
    'entityType',
    'status',
    'actions'
  ];

  dataSource: any[] = [];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.loadDummyData();
  }

  initForm() {
    this.workflowForm = this.fb.group({
      workflowName: ['', Validators.required],
      entityType: ['', Validators.required],
      status: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  // ✅ HARDCODED DATA
  loadDummyData() {
    this.dataSource = [
      { workflowId: 1, workflowName: 'Order Approval', entityType: 'ORDER', status: true },
      { workflowId: 2, workflowName: 'Invoice Flow', entityType: 'INVOICE', status: false },
      { workflowId: 3, workflowName: 'Delivery Process', entityType: 'DELIVERY', status: true }
    ];
  }

  saveWorkflow() {
    if (this.workflowForm.invalid) return;

    const value = this.workflowForm.value;

    if (this.isEditMode) {
      const index = this.dataSource.findIndex(x => x.workflowId === this.selectedId);
      if (index !== -1) {
        this.dataSource[index] = {
          workflowId: this.selectedId,
          ...value
        };
      }
    } else {
      this.dataSource.push({
        workflowId: new Date().getTime(),
        ...value
      });
    }

    this.closeForm();
  }

  editWorkflow(element: any) {
    this.isEditMode = true;
    this.selectedId = element.workflowId;

    this.workflowForm.patchValue({
      workflowName: element.workflowName,
      entityType: element.entityType,
      status: element.status
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteWorkflow(element: any) {
    this.dataSource = this.dataSource.filter(
      x => x.workflowId !== element.workflowId
    );
  }

  closeForm() {
    this.workflowForm.reset({
      workflowName: '',
      entityType: '',
      status: true
    });

    this.isEditMode = false;
    this.selectedId = null;
  }
}