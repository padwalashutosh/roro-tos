import { Component, Inject, Type } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

export interface DialogWrapperConfig {
  title: string;
  component: Type<any>;
  componentInputs?: { [key: string]: any };
  width?: string;
  height?: string;
}

@Component({
  selector: 'app-dialog-wrapper',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule
  ],
  template: `
    <div class="dialog-wrapper">

      <!-- Premium Glassmorphism + Gradient Header -->
      <header class="dialog-header">
        <div class="header-left">
          <mat-icon class="header-icon">add_location_alt</mat-icon>
          <h2 class="dialog-title">{{ config.title }}</h2>
        </div>

        <button 
          mat-icon-button 
          aria-label="Close dialog"
          class="close-button"
          (click)="close()"
          matTooltip="Close (Esc)"
          matTooltipPosition="left">
          <mat-icon>close</mat-icon>
        </button>
      </header>

      <!-- Main Content Area -->
      <div class="dialog-content">
        <ng-container 
          *ngComponentOutlet="config.component; inputs: config.componentInputs">
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100%;
    }

    .dialog-wrapper {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(12px);          /* glass effect */
      -webkit-backdrop-filter: blur(12px);
      border-radius: 20px;                  /* very modern rounded */
      overflow: hidden;
      box-shadow: 
        0 25px 80px -12px rgba(0, 0, 0, 0.22),
        0 8px 32px -8px rgba(54, 168, 205, 0.18);
      border: 1px solid rgba(54, 168, 205, 0.12);
    }

    .dialog-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 18px 28px;
      background: linear-gradient(135deg, #36a8cd 0%, #1e88e5 100%);
      border-bottom: 1px solid rgba(255,255,255,0.18);
      backdrop-filter: blur(4px);
      position: sticky;
      top: 0;
      z-index: 20;
      min-height: 72px;
    }

    .header-left {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .header-icon {
      color: white;
      font-size: 32px;
      width: 32px;
      height: 32px;
      opacity: 0.92;
    }

    .dialog-title {
      margin: 0;
      font-size: 1.55rem;
      font-weight: 600;
      color: white;
      letter-spacing: -0.3px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }

    .close-button {
      color: white;
      background: rgba(255,255,255,0.12);
      width: 48px;
      height: 48px;
      line-height: 48px;
      border-radius: 50%;
      transition: all 0.28s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .close-button:hover {
      background: rgba(255,255,255,0.25);
      transform: rotate(90deg) scale(1.08);
    }

    .close-button:active {
      transform: scale(0.92);
    }

    .dialog-content {
      flex: 1;
      overflow-y: auto;
      padding: 32px 36px;
      background: linear-gradient(to bottom, #fafcff, #ffffff);
    }

    /* Better form elements inside dialog */
    .dialog-content ::ng-deep {
      .mat-mdc-card {
        border-radius: 16px;
        box-shadow: 0 4px 24px rgba(0,0,0,0.06);
        background: white;
        margin-bottom: 28px;
        overflow: hidden;
      }

      .mat-mdc-form-field {
        width: 100%;
      }

      .mat-mdc-card-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #1e88e5;
        margin-bottom: 20px;
      }
    }

    /* Scrollbar beautification (optional) */
    .dialog-content::-webkit-scrollbar {
      width: 8px;
    }

    .dialog-content::-webkit-scrollbar-track {
      background: #f1f5f9;
    }

    .dialog-content::-webkit-scrollbar-thumb {
      background: #36a8cd;
      border-radius: 4px;
    }
  `]
})
export class DialogWrapperComponent {
  constructor(
    public dialogRef: MatDialogRef<DialogWrapperComponent>,
    @Inject(MAT_DIALOG_DATA) public config: DialogWrapperConfig
  ) {}

  close(result?: any) {
    this.dialogRef.close(result);
  }
}