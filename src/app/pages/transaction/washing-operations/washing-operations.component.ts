import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TimePickerDialogComponent } from 'src/app/common-components/Custom Date/timePickerDialogComponent';
import { WashingOperationsService } from './washing-operations.service';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';

@Component({
  selector: 'app-washing-operations',
  templateUrl: './washing-operations.component.html',
  styleUrl: './washing-operations.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class WashingOperationsComponent implements OnInit {

  washForm!: FormGroup;
  searchForm!: FormGroup;

  timerDisplay = '00:00:00';

  washBays = [
    { id: 1, name: 'Bay 1' },
    { id: 2, name: 'Bay 2' },
    { id: 3, name: 'Bay 3' }
  ];

  isEditMode = false;
  editIndex: number | null = null;

  data: any[] = [];
  vinList: any[] = [];
  filteredData: any[] = [];

  displayedColumns = ['vin', 'washBay', 'start', 'end', 'status', 'actions'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  totalRows = 0;
  pageSize = 5;
  currentPage = 0;
  pageSizeOptions = [2, 5, 10, 20, 50];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private washService: WashingOperationsService,
    private sharedUtils: SharedUtilsService,
  ) { }

  ngOnInit() {

    this.initForms();
    this.loadData();
    this.loadVIN();

    this.searchForm.valueChanges.subscribe(() => {
      this.applyFilter();
    });

  }

  private loadVIN() {
    this.washService.getActiveVin().subscribe(vin => {
      this.vinList = (vin || []).sort((a, b) =>
        a.id?.localeCompare(b.id) || 0
      );
    });
  }

  async openVinPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select VIN',
      data: this.vinList,
      displayFields: ['vinNumber', 'fuelTypeName'],
      columnHeaders: {
        vinNumber: 'VIN',
        fuelTypeName: 'Fuel Type'
      },
      valueField: 'vinNumber',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.washForm.get('vin')?.setValue(selected.vinNumber);
    }
  }

  clearVinNo() {
    this.washForm.get('vin')?.setValue('');
  }

  // ================= INIT FORMS =================
  initForms() {

    this.washForm = this.fb.group({
      vin: ['', [Validators.required, Validators.minLength(5)]],
      washBayId: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      status: [1] // Default DRAFT
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      status: ['']
    });

  }

  // ================= LOAD DATA FROM FIREBASE =================
  loadData() {

    this.washService.get().subscribe(res => {

      this.data = res;
      this.totalRows = this.data.length;

      this.updatePagedData();

    });

  }

  updatePagedData() {

    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.filteredData = this.data.slice(startIndex, endIndex);

  }

  // ================= TIME PICKER =================
  openTimePicker(field: 'start' | 'end') {

    const controlName = field === 'start' ? 'startTime' : 'endTime';
    const currentValue: string = this.washForm.get(controlName)?.value || '00:00';
    const [h, m] = currentValue.split(':').map(Number);

    const dialogRef = this.dialog.open(TimePickerDialogComponent, {
      width: '300px',
      data: {
        label: field === 'start' ? 'Wash Start Time' : 'Wash End Time',
        hour: isNaN(h) ? 0 : h,
        minute: isNaN(m) ? 0 : m
      }
    });

    dialogRef.afterClosed().subscribe((result: string | null) => {
      if (result) {
        this.washForm.patchValue({ [controlName]: result });
        this.validateTime();
      }
    });

  }

  validateTime() {

    const start = this.washForm.value.startTime;
    const end = this.washForm.value.endTime;

    if (!start || !end) return;

    const s = new Date(`1970-01-01 ${start}`);
    const e = new Date(`1970-01-01 ${end}`);

    if (e <= s) {
      alert('End time must be after start time');
      this.washForm.patchValue({ endTime: '' });
      return;
    }

    const diff = e.getTime() - s.getTime();
    this.timerDisplay = this.formatTime(diff);

  }

  // ================= SAVE / UPDATE =================
  saveWash() {

    if (this.washForm.invalid) {
      this.washForm.markAllAsTouched();
      alert('Please fill required fields');
      return;
    }

    const val = this.washForm.value;

    const record = {
      vin: val.vin,
      washBay: this.getBayName(val.washBayId),
      washBayId: val.washBayId,
      start: val.startTime,
      end: val.endTime,
      status: val.status || 1,
      createdDate: new Date()
    };

    if (this.isEditMode && this.editIndex !== null) {

      const id = this.data[this.editIndex].id;

      this.washService.update(id, record).then(() => {
        Swal.fire('Updated Successfully', '', 'success');
        this.loadData();
      });

    } else {

      this.washService.add(record).then(() => {
        Swal.fire('Saved Successfully', '', 'success');
        this.loadData();
      });

    }

    this.resetForm();

  }

  // ================= EDIT =================
  editForm(element: any) {

    this.isEditMode = true;
    this.editIndex = this.data.findIndex(x => x.id === element.id);

    this.washForm.patchValue({
      vin: element.vin,
      washBayId: element.washBayId,
      startTime: element.start,
      endTime: element.end,
      status: element.status || 1
    });

  }

  // ================= DELETE ================

  deleteMaterial(element: any) {

    Swal.fire({
      title: 'Are you sure?',
      text: 'This will permanently delete the record',
      icon: 'warning',
      showCancelButton: true
    }).then(result => {

      if (result.isConfirmed) {

        this.washService.delete(element.id).then(() => {
          Swal.fire('Deleted Successfully', '', 'success');
          this.loadData();
        });
      }
    });
  }

  // ================= FILTER =================
  applyFilter() {

    const search = (this.searchForm.value.searchQuery || '').toLowerCase();
    const status = this.searchForm.value.status;

    const filtered = this.data.filter(row => {

      const matchText =
        row.vin?.toLowerCase().includes(search) ||
        row.washBay?.toLowerCase().includes(search);

      const matchStatus = !status || row.status == status;

      return matchText && matchStatus;

    });

    this.totalRows = filtered.length;

    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;

    this.filteredData = filtered.slice(startIndex, endIndex);

  }

  clearSearch() {

    this.searchForm.patchValue({
      searchQuery: '',
      status: ''
    });

    this.currentPage = 0;
    this.totalRows = this.data.length;

    this.updatePagedData();

  }

  // ================= RESET =================
  resetForm() {

    this.washForm.reset({
      status: 1
    });

    this.timerDisplay = '00:00:00';
    this.isEditMode = false;
    this.editIndex = null;

  }

  // ================= HELPERS =================
  getBayName(id: number) {
    return this.washBays.find(x => x.id == id)?.name || '';
  }

  getStatusName(status: number) {

    switch (status) {
      case 1: return 'DRAFT';
      case 2: return 'IN PROGRESS';
      case 3: return 'COMPLETED';
      case 4: return 'CANCELLED';
      default: return '';
    }

  }

  formatTime(ms: number) {
    const sec = Math.floor(ms / 1000) % 60;
    const min = Math.floor(ms / 60000) % 60;
    const hr = Math.floor(ms / 3600000);
    return `${this.pad(hr)}:${this.pad(min)}:${this.pad(sec)}`;
  }

  pad(v: number) {
    return v < 10 ? '0' + v : '' + v;
  }

  pageChanged(event: PageEvent) {

    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;

    this.updatePagedData();

  }

}