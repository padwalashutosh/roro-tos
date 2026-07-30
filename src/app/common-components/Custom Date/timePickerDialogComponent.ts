import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { CommonModule } from '@angular/common';

export interface TimePickerData {
    label: string;
    hour: number;
    minute: number;
    period?: 'AM' | 'PM';
}

@Component({
    selector: 'app-time-picker-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatIconModule,
        MatButtonModule,
        MatDialogModule,
    ],
    template: `
    <div class="time-picker-dialog">
      <h2 class="time-picker-title">Select Time</h2>

      <div class="time-picker-body">

        <!-- HOURS -->
        <div class="time-column">
          <span class="time-label">Hours</span>
          <button mat-icon-button (click)="increment('hour')">
            <mat-icon>keyboard_arrow_up</mat-icon>
          </button>
          <div class="time-value">{{ pad(hour12) }}</div>
          <button mat-icon-button (click)="decrement('hour')">
            <mat-icon>keyboard_arrow_down</mat-icon>
          </button>
        </div>

        <div class="time-colon">:</div>

        <!-- MINUTES -->
        <div class="time-column">
          <span class="time-label">Minutes</span>
          <button mat-icon-button (click)="increment('minute')">
            <mat-icon>keyboard_arrow_up</mat-icon>
          </button>
          <div class="time-value">{{ pad(minute) }}</div>
          <button mat-icon-button (click)="decrement('minute')">
            <mat-icon>keyboard_arrow_down</mat-icon>
          </button>
        </div>

        <div class="time-column">
  <span class="time-label">AM/PM</span>

  <button mat-icon-button (click)="period='AM'">
    <mat-icon>keyboard_arrow_up</mat-icon>
  </button>

  <div class="time-value">{{ period }}</div>

  <button mat-icon-button (click)="period='PM'">
    <mat-icon>keyboard_arrow_down</mat-icon>
  </button>
</div>

      </div>

      <div class="time-picker-actions">
        <button mat-button (click)="cancel()">Cancel</button>
        <button mat-raised-button color="primary" (click)="confirm()">OK</button>
      </div>
    </div>
  `,
    styles: [`
    .time-picker-dialog {
      padding: 16px 24px 8px;
      min-width: 280px;
    }

    .time-picker-title {
      font-size: 20px;
      font-weight: 500;
      margin-bottom: 24px;
      color: #333;
    }

    .time-picker-body {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      margin-bottom: 24px;
    }

    .time-column {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }

    .time-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 4px;
    }

    .time-value {
      font-size: 48px;
      font-weight: 300;
      color: #333;
      min-width: 80px;
      text-align: center;
      line-height: 1;
      padding: 8px 0;
    }

    .time-colon {
      font-size: 48px;
      font-weight: 300;
      color: #333;
      margin-top: 28px;
      padding-bottom: 4px;
    }

    .time-picker-actions {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      padding-top: 8px;
      border-top: 1px solid #eee;
    }
  `]
})
export class TimePickerDialogComponent {
    hour12: number;
    minute: number;
    period: 'AM' | 'PM';

    constructor(
        public dialogRef: MatDialogRef<TimePickerDialogComponent>,
        @Inject(MAT_DIALOG_DATA) public data: TimePickerData
    ) {

        const hour24 = data.hour ?? 0;

        this.period = hour24 >= 12 ? 'PM' : 'AM';

        let h = hour24 % 12;
        if (h === 0) h = 12;

        this.hour12 = h;
        this.minute = data.minute ?? 0;
    }

    increment(field: 'hour' | 'minute') {

        if (field === 'hour') {
            this.hour12 = this.hour12 === 12 ? 1 : this.hour12 + 1;
        } else {
            this.minute = (this.minute + 1) % 60;
        }
    }

    decrement(field: 'hour' | 'minute') {

        if (field === 'hour') {
            this.hour12 = this.hour12 === 1 ? 12 : this.hour12 - 1;
        } else {
            this.minute = (this.minute - 1 + 60) % 60;
        }
    }

    pad(v: number): string {
        return v < 10 ? '0' + v : '' + v;
    }

    confirm() {

        let hour24 = this.hour12 % 12;

        if (this.period === 'PM') hour24 += 12;

        this.dialogRef.close(
            `${this.pad(this.hour12)}:${this.pad(this.minute)} ${this.period}`
        );
    }

    cancel() {
        this.dialogRef.close(null);
    }
}