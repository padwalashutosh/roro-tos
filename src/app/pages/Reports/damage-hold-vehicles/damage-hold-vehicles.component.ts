import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { DamageHOLDVehiclesService } from 'src/app/services/damage-hold-vehicles.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-damage-hold-vehicles',
  templateUrl: './damage-hold-vehicles.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class DamageHoldReportComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'vin', 'damageCode', 'damageDescription',
    'severityLevel', 'holdReason', 'inspectionDate',
    'inspector', 'currentLocation', 'daysInHold',
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize        = 5;
  currentPage     = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows       = 0;

  // Summary counts
  criticalCount = 0;
  highCount     = 0;
  medLowCount   = 0;

  searchForm!: FormGroup;

  /** All records from Firestore — filtered client-side */
  private allData: any[] = [];

  constructor(
    private fb:             FormBuilder,
    private alignService:   SmartAlignService,
    private reportService:  DamageHOLDVehiclesService,
  ) {}

  // ─────────────────────────────────────────────────────────────────────────
  ngOnInit() {
    this.initForm();
    this.subscribeToFirestore();
  }

  // ─── Form ─────────────────────────────────────────────────────────────────
  private initForm() {
    this.searchForm = this.fb.group({
      fromDate:      [null],
      toDate:        [null],
      severityLevel: [''],
      zone:          [''],
      vessel:        [''],
    });
  }

  // ─── Firestore subscription ───────────────────────────────────────────────
  private subscribeToFirestore() {
    this.reportService.getReportList().subscribe((data: any[]) => {
      // Normalise Firestore Timestamps → JS Date for date comparisons
      this.allData = data.map(item => ({
        ...item,
        inspectionDate: item.inspectionDate?.seconds
          ? new Date(item.inspectionDate.seconds * 1000)
          : item.inspectionDate
            ? new Date(item.inspectionDate)
            : null,
      }));
      this.applyFilter();
    });
  }

  // ─── Filter + pagination (client-side) ────────────────────────────────────
  fetchReportData() {
    const { fromDate, toDate, severityLevel, zone, vessel } = this.searchForm.value;

    const from = fromDate ? new Date(fromDate) : null;
    const to   = toDate   ? new Date(toDate)   : null;
    if (to) to.setHours(23, 59, 59, 999); // include full end day

    let filtered = this.allData.filter(v => {
      const inspDate = v.inspectionDate instanceof Date ? v.inspectionDate : null;

      const matchFrom   = !from || (inspDate && inspDate >= from);
      const matchTo     = !to   || (inspDate && inspDate <= to);
      const matchSev    = !severityLevel || v.severityLevel === severityLevel;
      const matchZone   = !zone   || v.zone   === zone;
      const matchVessel = !vessel || v.vessel === vessel;

      return matchFrom && matchTo && matchSev && matchZone && matchVessel;
    });

    // Summary counts
    this.criticalCount = filtered.filter(v => v.severityLevel === 'Critical').length;
    this.highCount     = filtered.filter(v => v.severityLevel === 'High').length;
    this.medLowCount   = filtered.filter(v =>
      v.severityLevel === 'Medium' || v.severityLevel === 'Low').length;
    this.totalRows     = filtered.length;

    // Client-side pagination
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

  // Alias used in template
  applyFilters() {
    this.applyFilter();
  }

  clearSearch() {
    this.searchForm.reset({
      fromDate: null, toDate: null,
      severityLevel: '', zone: '', vessel: '',
    });
    this.currentPage = 0;
    this.fetchReportData();
  }

  exportReport() {
    // Replace with your CSV / Excel export service
    console.log('Export triggered', this.dataSource.data);
    alert('Export functionality: integrate with your export service here.');
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────
  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  getSeverityClass(level: string): string {
    const map: Record<string, string> = {
      Critical: 'severity-critical',
      High:     'severity-high',
      Medium:   'severity-medium',
      Low:      'severity-low',
    };
    return map[level] || '';
  }

  getDaysClass(days: number): string {
    if (days >= 45) return 'days-critical';
    if (days >= 25) return 'days-high';
    if (days >= 10) return 'days-medium';
    return 'days-low';
  }

  // ─── Pagination ───────────────────────────────────────────────────────────
  pageChanged(event: any) {
    this.pageSize    = event.pageSize;
    this.currentPage = event.pageIndex;
    this.fetchReportData();
  }
}