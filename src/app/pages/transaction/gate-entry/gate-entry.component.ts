import { ViewEncapsulation } from '@angular/core';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-gate-entry',
  templateUrl: './gate-entry.component.html',
  encapsulation: ViewEncapsulation.None,
  styles: [`
    .transaction-status-badge {
      padding: 6px 16px;
      border-radius: 20px;
      font-weight: 600;
    }
    .bg-success { background: #28a745 !important; }
    .bg-danger { background: #dc3545 !important; }
    .bg-warning { background: #ffc107 !important; color: black; }
    .status-badge {
      padding: 5px 14px;
      border-radius: 16px;
      font-size: 0.9rem;
    }
    .validation-result-box {
      min-height: 220px;
    }
  `]
})
export class GateEntryComponent {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno', 'entryId', 'appointmentId', 'trailerNo', 'validationMethod',
    'status', 'entryTime', 'reason'
  ];

  dataSource = new MatTableDataSource<any>([]);
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50];
  totalRows = 0;

  gateEntryForm!: FormGroup;
  searchForm!: FormGroup;
  isEditMode: boolean = false;

  canOverride = true; // connect to auth service later

  constructor(private fb: FormBuilder) { }

  ngOnInit() {
    this.initForms();
    this.loadRecentEntries();
    this.searchForm.valueChanges.subscribe(() => this.applyFilter());
  }

  get f() {
    return this.gateEntryForm.controls;
  }

  private initForms() {
    this.gateEntryForm = this.fb.group({
      appointmentId: ['', Validators.required],
      trailerNo: [''],
      transporterName: [''],
      driverName: ['', Validators.required],
      driverLicense: ['', Validators.required],
      driverMobile: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
      gateLane: ['', Validators.required],
      overrideReason: ['']
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
      dateFilter: [null]
    });
  }

  private loadRecentEntries() {
    // Replace with real API
    const mock = [
      {
        entryId: 'GATE-2025-000123',
        appointmentId: 'APP-001',
        trailerNo: 'MH04GA1234',
        validationMethod: 'QR Scan',
        status: 'SUCCESS',
        entryTime: new Date(),
        reason: ''
      },
      {
        entryId: 'GATE-2025-000122',
        appointmentId: 'APP-002',
        trailerNo: 'KA05HB5678',
        validationMethod: 'RFID',
        status: 'BLOCKED',
        entryTime: new Date(Date.now() - 3600000),
        reason: 'Duplicate gate entry'
      }
    ];

    this.dataSource.data = mock;
    this.totalRows = mock.length;
  }

  getValidationClass(status: string): string {
    switch (status) {
      case 'SUCCESS': return 'bg-success';
      case 'BLOCKED': return 'bg-danger';
      case 'OVERRIDE': return 'bg-warning';
      default: return 'bg-secondary';
    }
  }

  async openBookingPopup() {
    // Replace with real popup/search
    const fake = {
      appointmentId: 'APP-005',
      trailerNo: 'TN09XY7890',
      transporterName: 'Global Transports'
    };

    this.gateEntryForm.patchValue({
      appointmentId: fake.appointmentId,
      trailerNo: fake.trailerNo,
      transporterName: fake.transporterName
    });
  }

  clearAppointment() {
    this.f['appointmentId'].reset();
  }

  validateEntry() {
    if (this.gateEntryForm.invalid) {
      this.gateEntryForm.markAllAsTouched();
      Swal.fire('Error', 'Please fill all required fields', 'error');
      return;
    }

    // Simulate validation
    const appointmentId = this.gateEntryForm.get('appointmentId')?.value;

    let result: any = { timestamp: new Date() };

    if (!appointmentId) {
      result.status = 'BLOCKED';
      result.reason = 'Invalid appointment';
      result.method = 'Manual';
    } else if (Math.random() > 0.8) {
      result.status = 'BLOCKED';
      result.reason = Math.random() > 0.5 ? 'Duplicate gate entry' : 'Blacklisted transporter';
      result.method = ['QR Scan', 'FASTag', 'RFID', 'ANPR'][Math.floor(Math.random() * 4)];
    } else {
      result.status = 'SUCCESS';
      result.method = ['QR Scan', 'FASTag', 'RFID', 'ANPR'][Math.floor(Math.random() * 4)];
    }

    Swal.fire({
      title: result.status === 'SUCCESS' ? 'Entry Allowed' : 'Entry Blocked',
      html: result.status === 'SUCCESS'
        ? `Trailer validated via <strong>${result.method}</strong>`
        : `Reason: <strong>${result.reason}</strong><br>Supervisor override available.`,
      icon: result.status === 'SUCCESS' ? 'success' : 'error'
    });

    if (result.status === 'SUCCESS') {
      this.addToRecentEntries('SUCCESS', result);
    } else {
      this.addToRecentEntries('BLOCKED', result);
    }
  }

  allowEntry() {
    Swal.fire({
      title: 'Confirm Gate Entry?',
      text: `Allow trailer ${this.gateEntryForm.get('trailerNo')?.value} to enter?`,
      icon: 'question',
      showCancelButton: true
    }).then(res => {
      if (res.isConfirmed) {
        Swal.fire('Success', 'Gate entry recorded.', 'success');
        this.addToRecentEntries('SUCCESS', { method: 'Manual' });
        this.resetForm();
      }
    });
  }

  blockEntry() {
    Swal.fire({
      title: 'Block Entry?',
      text: 'Provide reason for blocking:',
      input: 'textarea',
      inputPlaceholder: 'Enter reason...',
      showCancelButton: true
    }).then(res => {
      if (res.isConfirmed && res.value) {
        Swal.fire('Blocked', 'Entry blocked.', 'warning');
        this.addToRecentEntries('BLOCKED', { reason: res.value, method: 'Manual' });
        this.resetForm();
      }
    });
  }

  supervisorOverride() {
    const reason = this.gateEntryForm.get('overrideReason')?.value?.trim();
    if (!reason) {
      Swal.fire('Error', 'Override reason is required', 'error');
      return;
    }

    Swal.fire({
      title: 'Confirm Override?',
      text: 'This will allow entry despite validation failure.',
      icon: 'warning',
      showCancelButton: true
    }).then(res => {
      if (res.isConfirmed) {
        Swal.fire('Overridden', 'Entry allowed with supervisor override.', 'success');
        this.addToRecentEntries('OVERRIDE', { reason, method: 'Supervisor Override' });
        this.resetForm();
      }
    });
  }

  private addToRecentEntries(status: string, extra: any = {}) {
    const entry = {
      entryId: `GATE-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
      appointmentId: this.gateEntryForm.get('appointmentId')?.value,
      trailerNo: this.gateEntryForm.get('trailerNo')?.value,
      validationMethod: extra.method || 'Manual',
      status,
      entryTime: new Date(),
      reason: extra.reason || ''
    };
    this.dataSource.data = [entry, ...this.dataSource.data];
    this.totalRows = this.dataSource.data.length;
  }

  resetForm() {
    this.gateEntryForm.reset();
  }

  refreshData() {
    this.loadRecentEntries();
  }

  applyFilter() {
    this.loadRecentEntries();
  }

  clearSearch() {
    this.searchForm.reset();
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadRecentEntries();
  }

  viewEntry(e) {

  }

  save() {

  }

  closeForm() {

  }
}
