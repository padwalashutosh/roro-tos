import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';

export interface WashingReport {
  vin: string;
  washBayId: string;
  operator: string;
  washStartTime: Date;
  washEndTime: Date;
  washDuration: string;
  washStatus: string;
  readyForJetty: boolean;
}

@Component({
  selector: 'app-washing-operations-report',
  templateUrl: './washing-operations-report.component.html',
  styleUrl: './washing-operations-report.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class WashingOperationsReportComponent implements OnInit {

  filterForm!: FormGroup;

  dataSource = new MatTableDataSource<WashingReport>([]);
  originalData: WashingReport[] = [];

  displayedColumns: string[] = [
    'vin',
    'washBayId',
    'washStartTime',
    'washEndTime',
    'washDuration',
    'washStatus',
    'readyForJetty'
  ];

  washBays = ['WB-01', 'WB-02', 'WB-03'];
  operators = ['Operator A', 'Operator B', 'Operator C'];

  constructor(private fb: FormBuilder) { }

  ngOnInit(): void {

    this.filterForm = this.fb.group({
      fromDate: [''],
      toDate: [''],
      washBay: [''],
      operator: ['']
    });

    this.loadDummyData();

    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilter();
    });
  }

  loadDummyData() {

    this.originalData = [
      this.createRecord('VIN001', 'WB-01', 'Operator A', 20),
      this.createRecord('VIN002', 'WB-02', 'Operator B', 35),
      this.createRecord('VIN003', 'WB-03', 'Operator C', 15),
    ];

    this.dataSource.data = this.originalData;
  }

  createRecord(vin: string, bay: string, operator: string, durationMinutes: number): WashingReport {

    const start = new Date();
    const end = new Date(start.getTime() + durationMinutes * 60000);

    return {
      vin,
      washBayId: bay,
      operator,
      washStartTime: start,
      washEndTime: end,
      washDuration: durationMinutes + ' mins',
      washStatus: durationMinutes > 30 ? 'Delayed' : 'Completed',
      readyForJetty: durationMinutes <= 30
    };
  }

  startOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  endOfDay(date: Date): Date {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }

  applyFilter() {

    const { fromDate, toDate, washBay, operator } = this.filterForm.value;

    this.dataSource.data = this.originalData.filter(e => {

      const start = new Date(e.washStartTime);
      const end = new Date(e.washEndTime);

      // Date only compare (ignore time part)
      const matchesFrom = !fromDate ||
        start >= this.startOfDay(fromDate);

      const matchesTo = !toDate ||
        end <= this.endOfDay(toDate);

      const matchesBay = !washBay || e.washBayId === washBay;
      const matchesOperator = !operator || e.operator === operator;

      return matchesBay && matchesOperator && matchesFrom && matchesTo;
    });
  }
}