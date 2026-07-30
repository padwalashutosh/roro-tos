import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import Swal from 'sweetalert2';
import { JettyMovementControlService } from './jetty-movement-control.service';

@Component({
  selector: 'app-jetty-movement-control',
  templateUrl: './jetty-movement-control.component.html',
  styleUrl: './jetty-movement-control.component.scss'
})
export class JettyMovementControlComponent implements OnInit {

  jettyForm!: FormGroup;
  searchForm!: FormGroup;

  data: any[] = [];
  filteredData: any[] = [];

  cols = ['vin', 'gate', 'rfid', 'time', 'status', 'actions'];

  isEditMode = false;
  editId: string | null = null;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  totalRows = 0;
  pageSize = 5;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20];

  constructor(
    private fb: FormBuilder,
    private jettyService: JettyMovementControlService
  ) { }

  ngOnInit() {

    this.jettyForm = this.fb.group({
      vin: ['', [Validators.required, Validators.minLength(5)]],
      rfid: ['', Validators.required],
      gateNo: ['', Validators.required],
      exitTimestamp: [''],
      vesselMapped: [false],
      washDone: [false],
      hold: [false],
      jettyLane: [''],
      driver: [''],
      remarks: ['']
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });

    this.loadData();

    this.searchForm.valueChanges.subscribe(() => {
      this.applyFilter();
    });
  }

  // ================= LOAD =================
  loadData() {
    this.jettyService.get().subscribe(res => {

      this.data = res;
      console.log(this.data);   // 👈 ADD THIS LINE

      this.totalRows = this.data.length;
      this.updatePagedData();
    });
  }

  updatePagedData() {
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;
    this.filteredData = this.data.slice(start, end);
  }

  // ================= SAVE =================
  authorizeExit() {

    if (this.jettyForm.invalid) {
      this.jettyForm.markAllAsTouched();
      return;
    }

    const val = this.jettyForm.value;

    const record = {
      ...val,
      exitTimestamp: val.exitTimestamp, 
      status: val.washDone,
      createdDate: new Date()
    };

    if (this.isEditMode && this.editId) {

      this.jettyService.update(this.editId, record).then(() => {
        Swal.fire('Updated Successfully', '', 'success');
        this.loadData();
      });

    } else {

      this.jettyService.add(record).then(() => {
        Swal.fire('Saved Successfully', '', 'success');
        this.loadData();
      });
    }

    this.reset();
  }

  // ================= EDIT =================
  edit(row: any) {

    this.isEditMode = true;
    this.editId = row.id;

    this.jettyForm.patchValue({
      vin: row.vin,
      rfid: row.rfid,
      gateNo: row.gateNo,
      exitTimestamp: row.exitTimestamp,
      vesselMapped: row.vesselMapped,
      washDone: row.washDone,
      hold: row.hold,
      jettyLane: row.jettyLane,
      driver: row.driver,
      remarks: row.remarks
    });
  }

  // ================= DELETE =================
  delete(index: number) {

    const row = this.filteredData[index];

    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showCancelButton: true
    }).then(result => {

      if (result.isConfirmed) {

        this.jettyService.delete(row.id).then(() => {
          Swal.fire('Deleted Successfully', '', 'success');
          this.loadData();
        });
      }
    });
  }

  // ================= FILTER =================
  applyFilter() {

    const searchValue = (this.searchForm.get('searchQuery')?.value || '')
      .toString()
      .toLowerCase()
      .trim();

    const statusFilter = this.searchForm.get('statusFilter')?.value;

    let filtered = this.data.filter(row => {

      const vin = (row.vin ?? '').toString().toLowerCase();
      const gate = (row.gateNo ?? '').toString().toLowerCase();
      const rfid = (row.rfid ?? '').toString().toLowerCase();

      const matchText =
        vin.includes(searchValue) ||
        gate.includes(searchValue) ||
        rfid.includes(searchValue);

      const matchStatus =
        statusFilter === '' || statusFilter === null
          ? true
          : row.washDone === statusFilter;

      return matchText && matchStatus;
    });

    this.totalRows = filtered.length;
    this.currentPage = 0;

    const startIndex = 0;
    const endIndex = this.pageSize;

    this.filteredData = filtered.slice(startIndex, endIndex);
  }
  clearSearch() {
    this.searchForm.patchValue({
      searchQuery: '',
      statusFilter: ''
    });

    this.currentPage = 0;
    this.totalRows = this.data.length;
    this.updatePagedData();
  }

  reset() {
    this.jettyForm.reset();
    this.isEditMode = false;
    this.editId = null;
  }

  pageChanged(event: PageEvent) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.updatePagedData();
  }
}