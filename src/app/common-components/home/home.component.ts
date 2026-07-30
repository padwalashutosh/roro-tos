import { Component, AfterViewInit, OnInit, OnDestroy, ViewChild, ElementRef, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/auth/auth.service';
import { EnvService } from 'src/app/env.service';
import { Chart, registerables } from 'chart.js';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { homeService } from './home.service';
import Swal from 'sweetalert2';

interface Preset { label: string; from: Date; to: Date; openEnded?: boolean;}

interface DamagedVehicle {
  vin: string;
  checkLists: string[];
}

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('acquisitionChart') acquisitionChartRef!: ElementRef;
  @ViewChild('performanceChart') performanceChartRef!: ElementRef;
  @ViewChild('damagedPaginator') damagedPaginator!: MatPaginator;

  // ── Date Picker State ──────────────────────────────────────────────────────
  datePickerOpen = false;
  activePreset: string = 'Today';

  // Selected range
  selectedFrom!: Date;
  selectedTo!: Date;

  // Hover during range selection
  hoverDate: Date | null = null;
  pickingStart = true; // true = next click is start, false = next click is end

  // Calendar navigation
  leftMonth!: number;   // 0-11
  leftYear!: number;
  rightMonth!: number;
  rightYear!: number;

  // Time
  fromHour = 0;
  fromMinute = 0;
  toHour = 23;
  toMinute = 59;

  // Helpers
  readonly dayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  readonly hours   = Array.from({ length: 24 }, (_, i) => i);
  readonly minutes = Array.from({ length: 60 }, (_, i) => i);

  leftCells:  (Date | null)[] = [];
  rightCells: (Date | null)[] = [];

  // Presets
  readonly presets: Preset[] = this.buildPresets();

  // ── Dashboard State ────────────────────────────────────────────────────────
  gateTrailerTitle = 'GATE & TRAILER';
  gateTrailerCards: { label: string; value: string }[] = [];

  vinStatusTitle = 'VIN STATUS';
  vinStatusCards: { label: string; value: string }[] = [];

  yardWashTitle = 'YARD & WASH';
  yardWashCards: { label: string; value: string }[] = [];

  searchValue = '';
  trackingData: any = null;
  isTrackingLoading = false;

  // ── Damaged Vehicles State (paginated) ──────────────────────────────────────
  damagedVehiclesList: DamagedVehicle[] = [];
  totalDamagedVehicles = 0;
  isDamagedLoading = false;

  readonly pageSizeOptions = [10, 25, 50, 100];
  damagedPage = 0;            // 0-indexed, matches backend pageData.pageNumber
  damagedPageSize = 10;
  damagedTotalElements = 0;

  private acquisitionChartInstance!: Chart;

  private readonly colorPalette = [
    'card-green','card-orange','card-yellow','card-blue',
    'card-purple','card-red','card-teal','card-pink',
  ];

  constructor(
    private route: Router,
    public env: EnvService,
    public authService: AuthService,
    private homeService: homeService
  ) {
    Chart.register(...registerables);
  }

  ngOnInit(): void {
    this.initPicker();
    this.loadAllDateBasedStats();
  }

  ngAfterViewInit(): void {
    this.createPerformanceChart();
  }

  ngOnDestroy(): void {}

  // ── Preset builder ─────────────────────────────────────────────────────────
  private buildPresets(): Preset[] {
    const today = new Date();
    const sod = (d: Date) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
    const eod = (d: Date) => { const x = new Date(d); x.setHours(23,59,59,999); return x; };

    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);

    const last2 = new Date(today); last2.setDate(today.getDate() - 1);
    const last7 = new Date(today); last7.setDate(today.getDate() - 6);
    const last30 = new Date(today); last30.setDate(today.getDate() - 29);

    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd   = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const prevMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const prevMonthEnd   = new Date(today.getFullYear(), today.getMonth(), 0);

    const fyStart = today.getMonth() >= 3
      ? new Date(today.getFullYear(), 3, 1)
      : new Date(today.getFullYear() - 1, 3, 1);
    const fyEnd   = new Date(fyStart.getFullYear() + 1, 2, 31);

    const prevFyStart = new Date(fyStart.getFullYear() - 1, 3, 1);
    const prevFyEnd   = new Date(fyStart.getFullYear(), 2, 31);

   return [
  {
    label: 'Today',
    from: sod(today),
    to: new Date(),
    openEnded: true
  },

  {
    label: 'Yesterday',
    from: sod(yesterday),
    to: eod(yesterday)
  },

  // {
  //   label: 'Last 2 Days',
  //   from: sod(last2),
  //   to: new Date(),
  //   openEnded: true
  // },

  // {
  //   label: 'Last 7 Days',
  //   from: sod(last7),
  //   to: new Date(),
  //   openEnded: true
  // },

  // {
  //   label: 'Last 30 Days',
  //   from: sod(last30),
  //   to: new Date(),
  //   openEnded: true
  // },

  // {
  //   label: 'This Month',
  //   from: sod(monthStart),
  //   to: new Date(),
  //   openEnded: true
  // },

  // {
  //   label: 'Last Month',
  //   from: sod(prevMonthStart),
  //   to: eod(prevMonthEnd)
  // },

  // {
  //   label: 'Current Finance Year',
  //   from: sod(fyStart),
  //   to: new Date(),
  //   openEnded: true
  // },

  // {
  //   label: 'Last Finance Year',
  //   from: sod(prevFyStart),
  //   to: eod(prevFyEnd)
  // }
];
  }

  // ── Picker init ────────────────────────────────────────────────────────────
  private initPicker(): void {
    const today = new Date();
    this.selectedFrom = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0);
    this.selectedTo = new Date();
    this.fromHour = 0; this.fromMinute = 0;
    this.toHour = today.getHours(); this.toMinute = today.getMinutes();

    this.leftMonth = today.getMonth();
    this.leftYear  = today.getFullYear();
    this.syncRightCalendar();
    this.buildCells();
    this.pickingStart = true;
  }

  private syncRightCalendar(): void {
    let m = this.leftMonth + 1;
    let y = this.leftYear;
    if (m > 11) { m = 0; y++; }
    this.rightMonth = m;
    this.rightYear  = y;
  }

  // ── Calendar cell builder ──────────────────────────────────────────────────
  buildCells(): void {
    this.leftCells  = this.makeCells(this.leftYear,  this.leftMonth);
    this.rightCells = this.makeCells(this.rightYear, this.rightMonth);
  }

  private makeCells(year: number, month: number): (Date | null)[] {
    const first = new Date(year, month, 1).getDay();
    const days  = new Date(year, month + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(new Date(year, month, d));
    return cells;
  }

  // ── Navigation ─────────────────────────────────────────────────────────────
  prevMonth(): void {
    if (this.leftMonth === 0) { this.leftMonth = 11; this.leftYear--; }
    else this.leftMonth--;
    this.syncRightCalendar();
    this.buildCells();
  }

  nextMonth(): void {
    if (this.leftMonth === 11) { this.leftMonth = 0; this.leftYear++; }
    else this.leftMonth++;
    this.syncRightCalendar();
    this.buildCells();
  }

  // ── Day selection ──────────────────────────────────────────────────────────
  selectDay(date: Date): void {
    this.activePreset = '';
    if (this.pickingStart) {
      this.selectedFrom = new Date(date);
      this.selectedTo   = new Date(date);
      this.pickingStart = false;
    } else {
      if (date < this.selectedFrom) {
        this.selectedTo   = new Date(this.selectedFrom);
        this.selectedFrom = new Date(date);
      } else {
        this.selectedTo = new Date(date);
      }
      this.hoverDate    = null;
      this.pickingStart = true;
    }
  }

  hoverDay(date: Date): void {
    if (!this.pickingStart) this.hoverDate = date;
  }

  // ── Cell state checks ──────────────────────────────────────────────────────
  isToday(d: Date): boolean {
    const t = new Date();
    return d.getDate() === t.getDate() && d.getMonth() === t.getMonth() && d.getFullYear() === t.getFullYear();
  }

  isStart(d: Date): boolean {
    return this.sameDay(d, this.selectedFrom);
  }

  isEnd(d: Date): boolean {
    const end = (!this.pickingStart && this.hoverDate) ? this.hoverDate : this.selectedTo;
    return this.sameDay(d, end);
  }

  isInRange(d: Date): boolean {
    const end = (!this.pickingStart && this.hoverDate) ? this.hoverDate : this.selectedTo;
    const lo  = this.selectedFrom < end ? this.selectedFrom : end;
    const hi  = this.selectedFrom < end ? end : this.selectedFrom;
    return d > lo && d < hi;
  }

  isFuture(d: Date): boolean {
    const today = new Date(); today.setHours(23,59,59,999);
    return d > today;
  }

  private sameDay(a: Date, b: Date): boolean {
    return a && b && a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear();
  }

  // ── Presets ────────────────────────────────────────────────────────────────
  applyPreset(p: Preset): void {
    this.activePreset = p.label;

    const now = new Date();

    this.selectedFrom = new Date(p.from);

    this.selectedTo = p.openEnded
      ? now
      : new Date(p.to);

    this.fromHour = this.selectedFrom.getHours();
    this.fromMinute = this.selectedFrom.getMinutes();

    this.toHour = this.selectedTo.getHours();
    this.toMinute = this.selectedTo.getMinutes();

    this.pickingStart = true;
    this.hoverDate = null;

    this.leftMonth = this.selectedFrom.getMonth();
    this.leftYear = this.selectedFrom.getFullYear();

    this.syncRightCalendar();
    this.buildCells();

    // close popup automatically
    this.datePickerOpen = false;

    // call APIs automatically
    this.loadAllDateBasedStats();
  }

  // ── Picker open/close ──────────────────────────────────────────────────────
  toggleDatePicker(event: Event): void {
    event.stopPropagation();
    this.datePickerOpen = !this.datePickerOpen;
  }

  closeDatePicker(): void {
    this.datePickerOpen = false;
    this.pickingStart = true;
    this.hoverDate = null;
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.datePickerOpen) this.closeDatePicker();
  }

  // ── Apply ──────────────────────────────────────────────────────────────────
  applyDateFilter(): void {
    this.datePickerOpen = false;
    this.loadAllDateBasedStats();
  }

  // ── Display label in trigger field ────────────────────────────────────────
  getDisplayRange(): string {
    if (!this.selectedFrom || !this.selectedTo) return 'Select Date Range...';
    const fmt = (d: Date, h: number, m: number) =>
      `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()} ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
    return `${fmt(this.selectedFrom, this.fromHour, this.fromMinute)}  →  ${fmt(this.selectedTo, this.toHour, this.toMinute)}`;
  }

  getMonthLabel(year: number, month: number): string {
    return new Date(year, month, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
  }

  // ── Build API datetime strings (yyyy-MM-dd HH:mm) ───────────────────────────
  private buildFromStr(): string {
    const d = this.selectedFrom;
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(this.fromHour).padStart(2,'0')}:${String(this.fromMinute).padStart(2,'0')}`;
  }

  private buildToStr(): string {
    const d = this.selectedTo;
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(this.toHour).padStart(2,'0')}:${String(this.toMinute).padStart(2,'0')}`;
  }

  // ── Build API date-only strings (yyyy-MM-dd) — used by damaged-vehicles ─────
  private buildDateOnlyStr(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  }

  // ── Load all date-based endpoints ───────────────────────────────────────────
  private loadAllDateBasedStats(): void {
    const from = this.buildFromStr();
    const to   = this.buildToStr();

    this.loadGateTrailerStats(from, to);
    this.loadVinStats(from, to);
    this.loadYardWashStats(from, to);
    this.loadDriverPerformance(from, to);

    // date filter changed → always go back to page 1 for damaged vehicles
    this.damagedPage = 0;
    this.loadDamagedVehicles();
  }

  getCardColor(i: number): string {
    return this.colorPalette[i % this.colorPalette.length];
  }

  // ── Gate & Trailer ─────────────────────────────────────────────────────────
  private loadGateTrailerStats(from: string, to: string): void {
    this.gateTrailerCards = [];
    this.homeService.getGateTrailerStats(from, to).subscribe({
      next: (res) => {
        if (!res.error && res.data) {
          this.gateTrailerTitle = res.title ?? 'GATE & TRAILER';
          this.gateTrailerCards = res.data;
        }
      },
      error: (err) => console.error('Gate & Trailer error:', err.message)
    });
  }

  // ── VIN Stats ──────────────────────────────────────────────────────────────
  private loadVinStats(from: string, to: string): void {
    this.vinStatusCards = [];
    this.homeService.getVinStats(from, to).subscribe({
      next: (res) => {
        if (!res.error && res.data) {
          this.vinStatusTitle = res.title ?? 'VIN STATUS';
          this.vinStatusCards = res.data;
        }
      },
      error: (err) => console.error('VIN stats error:', err.message)
    });
  }

  private loadYardWashStats(from: string, to: string): void {
    this.yardWashCards = [];
    this.homeService.getYardWashStats(from, to).subscribe({
      next: (res) => {
        if (!res.error && res.data) {
          this.yardWashTitle = res.title ?? 'YARD & WASH';
          this.yardWashCards = res.data;
        }
      },
      error: (err) => {
        console.error('Yard & Wash error:', err.message);
      }
    });
  }

  // ── Driver Performance (now date-driven — same pattern as the cards above) ──
  private loadDriverPerformance(from: string, to: string): void {
    this.homeService.getDriverPerformance(from, to).subscribe({
      next: (res) => {
        if (!res.error && res.data) {
          const map = new Map<string, number>();
          res.data.forEach((item: any) => {
            map.set(item.driverName, (map.get(item.driverName) ?? 0) + item.completedMovements);
          });
          const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
          this.buildDriverChart(sorted.map(([n]) => n), sorted.map(([, v]) => v));
        }
      },
      error: (err) => console.error('Driver performance error:', err.message)
    });
  }

  private buildDriverChart(labels: string[], data: number[]): void {
    if (!this.acquisitionChartRef) return;
    if (this.acquisitionChartInstance) this.acquisitionChartInstance.destroy();
    const ctx = this.acquisitionChartRef.nativeElement.getContext('2d');
    this.acquisitionChartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: 'Completed Movements', data,
          backgroundColor: ['rgba(244,124,44,0.85)','rgba(217,100,26,0.85)','rgba(255,150,80,0.85)','rgba(244,124,44,0.65)','rgba(217,100,26,0.65)','rgba(255,150,80,0.65)'],
          borderColor: ['#F47C2C','#D9641A','#FF9650','#F47C2C','#D9641A','#FF9650'],
          borderWidth: 1, borderRadius: 6,
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { backgroundColor: 'rgba(255,255,255,0.95)', titleColor: '#D9641A', bodyColor: '#333', borderColor: '#F47C2C', borderWidth: 1, callbacks: { label: (c: any) => c.parsed.y } } },
        scales: { y: { beginAtZero: true, max: 300, grid: { color: 'rgba(225,229,235,0.5)' }, ticks: { stepSize: 25, color: '#666' } }, x: { grid: { display: false }, ticks: { color: '#666' } } }
      }
    });
  }

  trackStatus(): void {
    if (!this.searchValue?.trim()) return;
    this.isTrackingLoading = true;
    this.homeService.trackVehicleStatus(this.searchValue).subscribe({
      next: (res) => {
        this.isTrackingLoading = false;
        if (res.error) { this.trackingData = null; Swal.fire({ icon: 'warning', title: 'Tracking Status', text: res.message, confirmButtonColor: '#F47C2C' }); return; }
        if (res.data) this.trackingData = res.data;
      },
      error: (err) => { this.isTrackingLoading = false; this.trackingData = null; Swal.fire({ icon: 'error', title: 'Error', text: err.message || 'Something went wrong', confirmButtonColor: '#F47C2C' }); }
    });
  }

  clearTracking(): void { this.searchValue = ''; this.trackingData = null; }

  // ── Damaged Vehicles (paginated via mat-paginator) ──────────────────────────
  private loadDamagedVehicles(): void {
    const from = this.buildDateOnlyStr(this.selectedFrom);
    const to   = this.buildDateOnlyStr(this.selectedTo);

    this.isDamagedLoading = true;
    this.homeService.getDamagedVehicles(from, to, this.damagedPage, this.damagedPageSize).subscribe({
      next: (res) => {
        this.isDamagedLoading = false;
        if (!res.error && res.data) {
          this.totalDamagedVehicles = res.data.totalDamagedVehicles ?? 0;
          this.damagedVehiclesList  = res.data.vehicles ?? [];
        }
        if (res.pageData) {
          this.damagedPage          = res.pageData.pageNumber ?? this.damagedPage;
          this.damagedPageSize      = res.pageData.pageSize ?? this.damagedPageSize;
          this.damagedTotalElements = res.pageData.totalElements ?? 0;
        } else {
          this.damagedTotalElements = this.totalDamagedVehicles;
        }

        // mat-paginator only reads [pageIndex]/[length] on init — force-sync it
        // after every load, same as slot-master.loadData() does for its paginator
        setTimeout(() => {
          if (this.damagedPaginator) {
            this.damagedPaginator.pageIndex = this.damagedPage;
            this.damagedPaginator.length    = this.damagedTotalElements;
          }
        });
      },
      error: (err) => {
        this.isDamagedLoading = false;
        this.damagedVehiclesList = [];
        this.totalDamagedVehicles = 0;
        this.damagedTotalElements = 0;
        console.error('Damaged vehicles error:', err.message);
      }
    });
  }

  damagedPageChanged(event: PageEvent): void {
    this.damagedPageSize = event.pageSize;
    this.damagedPage = event.pageIndex;
    this.loadDamagedVehicles();
  }

  getDamageTagClass(name: string): string {
    const lower = (name || '').toLowerCase();
    if (lower.includes('exterior')) return 'tag-exterior';
    if (lower.includes('interior')) return 'tag-interior';
    if (lower.includes('tyre') || lower.includes('tire')) return 'tag-tyres';
    if (lower.includes('electronic')) return 'tag-electronics';
    if (lower.includes('identification')) return 'tag-identification';
    if (lower.includes('accessor') || lower.includes('document')) return 'tag-documents';
    return 'tag-default';
  }

  private createPerformanceChart(): void {
    if (!this.performanceChartRef) return;
    const ctx = this.performanceChartRef.nativeElement.getContext('2d');
    new Chart(ctx, {
      type: 'line',
      data: { labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul'], datasets: [{ label: 'VIN Processed', data: [1200,1900,1500,2100,1800,2500,2200], borderColor: '#F47C2C', backgroundColor: 'rgba(244,124,44,0.15)', borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#F47C2C', pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 6, pointHoverRadius: 8, yAxisID: 'y' }, { label: 'Vessels Handled', data: [8,12,10,15,13,18,16], borderColor: '#D9641A', backgroundColor: 'rgba(217,100,26,0.15)', borderWidth: 3, fill: true, tension: 0.4, pointBackgroundColor: '#D9641A', pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 6, pointHoverRadius: 8, yAxisID: 'y1' }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top', labels: { color: '#333', usePointStyle: true, padding: 20 } }, tooltip: { backgroundColor: 'rgba(255,255,255,0.9)', titleColor: '#2a7a9a', bodyColor: '#333', borderColor: '#36a8cd', borderWidth: 1 } }, scales: { y: { beginAtZero: true, position: 'left', title: { display: true, text: 'VIN Processed', color: '#F47C2C' }, grid: { color: 'rgba(225,229,235,0.5)' }, ticks: { color: '#666', callback: (v: any) => v.toLocaleString() }, min: 0, max: 3000 }, y1: { beginAtZero: true, position: 'right', title: { display: true, text: 'Vessels Handled', color: '#D9641A' }, grid: { drawOnChartArea: false }, ticks: { color: '#666', stepSize: 5 }, min: 0, max: 25 }, x: { grid: { color: 'rgba(225,229,235,0.5)' }, ticks: { color: '#666' } } } }
    });
  }

  redirectVesselPage() { this.route.navigate(['/vessel-registration']); }
  redirectVoyagePage() { this.route.navigate(['/voyage-manifest']); }
}