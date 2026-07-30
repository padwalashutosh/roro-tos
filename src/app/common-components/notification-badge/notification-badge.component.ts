import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-notification-badge',
  templateUrl: './notification-badge.component.html',
})
export class NotificationBadgeComponent {
  @Input() pendingItems: any[] = [];
  @Output() itemSelected = new EventEmitter<any>();

  showDropdown = false;
  totalPending = 0;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['pendingItems']) {
      this.totalPending = this.pendingItems.length;
    }
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
  }

  closeDropdown(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.showDropdown = false;
  }

  handleItemClick(item: any, event: Event) {
    event.stopPropagation();
    this.itemSelected.emit(item);
    this.closeDropdown();
  }

  getStatusText(status: number): string {
    switch (status) {
      case 1: return 'Draft';
      case 2: return 'Amended';
      case 3: return 'Submitted';
      default: return '';
    }
  }

  getStatusClass(status: number): string {
    switch (status) {
      case 1: return 'status-draft';
      case 2: return 'status-amended';
      case 3: return 'status-submitted';
      default: return '';
    }
  }
}