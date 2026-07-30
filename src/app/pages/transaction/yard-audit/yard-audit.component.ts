import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { YardAuditService } from 'src/app/services/yard-audit.service';

@Component({
  selector: 'app-yard-audit',
  templateUrl: './yard-audit.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class YardAuditComponent implements OnInit {

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno', 'auditId', 'auditDate', 'auditType',
    'expectedCount', 'actualCount', 'mismatchCount', 'status', 'actions'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();

  pageSize        = 5;
  currentPage     = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows       = 0;
  isEditMode      = false;

  yardAuditForm!: FormGroup;
  searchForm!:    FormGroup;

  /** Firestore document id of record being edited */
  private selectedDocId: string | null = null;

  /** All records from Firestore — filtered client-side */
  private allData: any[] = [];

  /** System expected count — replace with Firestore/API lookup as needed */
  private readonly SYSTEM_EXPECTED_COUNT = 120;

  constructor(
    private fb:           FormBuilder,
    private alignService: SmartAlignService,
    private auditService: YardAuditService,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  ngOnInit() {
    this.initForms();
    this.subscribeToFirestore();

    // Auto-calculate Mismatch Count when Actual Count changes
    this.yardAuditForm.get('actualCount')?.valueChanges.subscribe(actual => {
      const expected = this.yardAuditForm.get('expectedCount')?.value;
      if (actual !== null && actual !== '' && expected !== null && expected !== '') {
        const mismatch = Number(expected) - Number(actual);
        this.yardAuditForm.get('mismatchCount')?.setValue(mismatch, { emitEvent: false });
      } else {
        this.yardAuditForm.get('mismatchCount')?.setValue('', { emitEvent: false });
      }
    });

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  // ─── Forms ────────────────────────────────────────────────────────────────
  private initForms() {
    this.yardAuditForm = this.fb.group({
      auditId:       [{ value: '', disabled: true }],
      auditDate:     [{ value: '', disabled: true }],
      auditType:     ['', Validators.required],
      expectedCount: [{ value: '', disabled: true }],
      actualCount:   ['', Validators.required],
      mismatchCount: [{ value: '', disabled: true }],
      status:        [''],
      remarks:       [''],
    });

    this.searchForm = this.fb.group({
      searchQuery:  [''],
      statusFilter: [''],
    });
  }

  // ─── Firestore subscription ───────────────────────────────────────────────
  private subscribeToFirestore() {
    this.auditService.getAuditList().subscribe((data: any[]) => {
      this.allData = data;
      this.applyFilter();
    });
  }

  // ─── Client-side filter + pagination ─────────────────────────────────────
  applyFilter() {
    this.currentPage = 0;
    this.renderTable();
  }

  private renderTable() {
    const query        = (this.searchForm.get('searchQuery')?.value || '').trim().toLowerCase();
    const statusFilter = this.searchForm.get('statusFilter')?.value;

    let filtered = this.allData.filter(item => {
      const matchQuery = !query ||
        (item.auditId   || '').toLowerCase().includes(query) ||
        (item.auditType || '').toLowerCase().includes(query);

      const matchStatus =
        statusFilter === '' || statusFilter === null || statusFilter === undefined
          ? true
          : item.status === statusFilter;

      return matchQuery && matchStatus;
    });

    this.totalRows = filtered.length;
    const start = this.currentPage * this.pageSize;
    this.dataSource = new MatTableDataSource(filtered.slice(start, start + this.pageSize));

    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length    = this.totalRows;
    });
  }

  clearSearch() {
    this.searchForm.reset({ searchQuery: '', statusFilter: '' });
    this.applyFilter();
  }

  // ─── Save / Update ────────────────────────────────────────────────────────
  saveAudit() {
    if (this.yardAuditForm.invalid) {
      this.yardAuditForm.markAllAsTouched();
      return;
    }

    const formValue = this.yardAuditForm.getRawValue();

    if (this.isEditMode && this.selectedDocId) {
      // ── UPDATE ──
      const updatePayload = {
        auditType:     formValue.auditType,
        actualCount:   Number(formValue.actualCount),
        mismatchCount: Number(formValue.expectedCount) - Number(formValue.actualCount),
        status:        formValue.status,
        remarks:       formValue.remarks || '',
      };

      this.auditService.updateAudit(this.selectedDocId, updatePayload)
        .then(() => {
          Swal.fire({
            icon: 'success', title: 'Success',
            text: 'Yard Audit updated successfully.',
            position: 'top', allowOutsideClick: false,
          }).then(r => { if (r.isConfirmed) this.closeForm(); });
        })
        .catch(err => Swal.fire('Error', err.message, 'error'));

    } else {
      // ── ADD ── generate Audit ID and stamp date here
      const now      = new Date();
      const year     = now.getFullYear();
      const randomId = Math.floor(1000 + Math.random() * 9000); // 4-digit random suffix
      const auditId  = `AUD-${year}-${randomId}`;

      const newRecord = {
        auditId,
        auditDate:     now,
        auditType:     formValue.auditType,
        expectedCount: this.SYSTEM_EXPECTED_COUNT,
        actualCount:   Number(formValue.actualCount),
        mismatchCount: this.SYSTEM_EXPECTED_COUNT - Number(formValue.actualCount),
        remarks:       formValue.remarks || '',
        status:        true,
      };

      this.auditService.addAudit(newRecord)
        .then(() => {
          Swal.fire({
            icon: 'success', title: 'Success',
            text: 'Yard Audit saved successfully.',
            position: 'top', allowOutsideClick: false,
          }).then(r => { if (r.isConfirmed) this.closeForm(); });
        })
        .catch(err => Swal.fire('Error', err.message, 'error'));
    }
  }

  // ─── Edit ─────────────────────────────────────────────────────────────────
  editForm(audit: any) {
    this.isEditMode    = true;
    this.selectedDocId = audit.id;   // Firestore document id

    this.yardAuditForm.patchValue({
      auditId:       audit.auditId   || '',
      auditDate:     audit.auditDate
        ? new Date(audit.auditDate?.seconds
            ? audit.auditDate.seconds * 1000          // Firestore Timestamp
            : audit.auditDate).toLocaleString()
        : '',
      auditType:     audit.auditType    || '',
      expectedCount: audit.expectedCount,
      actualCount:   audit.actualCount,
      mismatchCount: audit.mismatchCount,
      status:        audit.status,
      remarks:       audit.remarks      || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─── Delete ───────────────────────────────────────────────────────────────
  deleteAudit(audit: any) {
    Swal.fire({
      title:              'Delete Audit?',
      text:               `Do you really want to delete audit: ${audit.auditId || 'this record'}?`,
      icon:               'warning',
      background:         '#f6f6f6',
      showCancelButton:   true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor:  '#807474',
      confirmButtonText:  'Yes, delete it!',
      allowOutsideClick:  false,
    }).then(result => {
      if (result.isConfirmed) {
        this.auditService.deleteAudit(audit.id)
          .then(() =>
            Swal.fire({
              icon: 'success', title: 'Deleted',
              text: 'Audit record has been deleted.',
              allowOutsideClick: false,
            })
          )
          .catch(err => Swal.fire('Error', err.message, 'error'));
      }
    });
  }

  // ─── Close / Reset ────────────────────────────────────────────────────────
  closeForm() {
    this.isEditMode    = false;
    this.selectedDocId = null;
    this.yardAuditForm.reset();
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────
  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  // ─── Pagination ───────────────────────────────────────────────────────────
  pageChanged(event: any) {
    this.pageSize    = event.pageSize;
    this.currentPage = event.pageIndex;
    this.renderTable();
  }
}