import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { YardAuditReconciliationService } from 'src/app/services/yard-audit-reconciliation.service';

@Component({
  selector: 'app-yard-audit-reconciliation',
  templateUrl: './yard-audit-reconciliation.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class YardAuditReconciliationComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'auditId', 'zone', 'vin',
    'expectedLocation', 'actualLocation',
    'rfidScanStatus', 'mismatchFlag', 'remarks', 'auditConductedBy',
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize        = 5;
  currentPage     = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows       = 0;

  // Summary counts
  matchedCount     = 0;
  mismatchCount    = 0;
  notScannedCount  = 0;

  searchForm!: FormGroup;

  /** All records from Firestore — filtered client-side */
  private allData: any[] = [];

  constructor(
    private fb:             FormBuilder,
    private alignService:   SmartAlignService,
    private reportService:  YardAuditReconciliationService,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  ngOnInit() {
    this.initForm();
    this.subscribeToFirestore();
  }

  // ─── Form ─────────────────────────────────────────────────────────────────
  private initForm() {
    this.searchForm = this.fb.group({
      auditDate: [null],
      zone:      [''],
    });
  }

  // ─── Firestore subscription ───────────────────────────────────────────────
  private subscribeToFirestore() {
    this.reportService.getReconciliationList().subscribe((data: any[]) => {
      // Normalise Firestore Timestamps → JS Date
      this.allData = data.map(item => ({
        ...item,
        auditDate: item.auditDate?.seconds
          ? new Date(item.auditDate.seconds * 1000)
          : item.auditDate ? new Date(item.auditDate) : null,
      }));
      this.applyFilter();
    });
  }

  // ─── Filter + pagination (client-side) ────────────────────────────────────
  fetchReportData() {
    const { auditDate, zone } = this.searchForm.value;

    let filtered = this.allData.filter(r => {
      const matchDate = !auditDate
        ? true
        : r.auditDate instanceof Date &&
          r.auditDate.toDateString() === new Date(auditDate).toDateString();
      const matchZone = !zone || r.zone === zone;
      return matchDate && matchZone;
    });

    // Summary counts
    this.matchedCount    = filtered.filter(r => r.mismatchFlag === 'No Mismatch').length;
    this.mismatchCount   = filtered.filter(r => r.mismatchFlag === 'Mismatch').length;
    this.notScannedCount = filtered.filter(r => r.rfidScanStatus === 'Not Scanned').length;
    this.totalRows       = filtered.length;

    const start = this.currentPage * this.pageSize;
    this.dataSource = new MatTableDataSource(filtered.slice(start, start + this.pageSize));

    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length    = this.totalRows;
    });
  }

  applyFilter() {
    this.currentPage = 0;
    this.fetchReportData();
  }

  clearSearch() {
    this.searchForm.reset({ auditDate: null, zone: '' });
    this.currentPage = 0;
    this.fetchReportData();
  }

  exportReport() {
    console.log('Export triggered', this.dataSource.data);
    alert('Export functionality: integrate with your export service here.');
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────
  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  getRfidClass(status: string): string {
    const map: Record<string, string> = {
      'Scanned':     'rfid-scanned',
      'Not Scanned': 'rfid-not-scanned',
    };
    return map[status] || '';
  }

  getRfidIcon(status: string): string {
    const map: Record<string, string> = {
      'Scanned':     'wifi',
      'Not Scanned': 'wifi_off',
    };
    return map[status] || 'help_outline';
  }

  getMismatchClass(flag: string): string {
    const map: Record<string, string> = {
      'No Mismatch': 'flag-ok',
      'Mismatch':    'flag-mismatch',
      'Pending':     'flag-pending',
    };
    return map[flag] || '';
  }

  // ─── Pagination ───────────────────────────────────────────────────────────
  pageChanged(event: any) {
    this.pageSize    = event.pageSize;
    this.currentPage = event.pageIndex;
    this.fetchReportData();
  }
}