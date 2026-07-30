
import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { MatTableDataSource } from '@angular/material/table';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';

@Component({
  selector: 'app-buffer-yard-allocation',
  templateUrl: './buffer-yard-allocation.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class BufferYardAllocationComponent implements OnInit {

  displayedColumns: string[] = [
    'srno', 'vinName', 'zoneName', 'slotName', 'parkedTime', 'status', 'actions'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 5;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows = 0;
  isEditMode = false;

  bufferYardForm!: FormGroup;
  searchForm!: FormGroup;

  vinList: any[] = [];
  zoneList: any[] = [];
  slotList: any[] = [];

  // ── Hardcoded Dropdown Data ──────────────────────────────────────────────────

  private dummyVins: any[] = [
    { configurationDataId: 301, code: 'VIN-001', name: '1HGCM82633A004352' },
    { configurationDataId: 302, code: 'VIN-002', name: '2T1BURHE0JC043821' },
    { configurationDataId: 303, code: 'VIN-003', name: '3VWFE21C04M000001' },
    { configurationDataId: 304, code: 'VIN-004', name: '4T1BF3EK8AU126842' },
    { configurationDataId: 305, code: 'VIN-005', name: '5FNRL5H63GB033492' },
    { configurationDataId: 306, code: 'VIN-006', name: '6G1ZT54826F141234' },
  ];

  private dummyZones: any[] = [
    { configurationDataId: 401, code: 'ZONE-A', name: 'Zone A - North Bay' },
    { configurationDataId: 402, code: 'ZONE-B', name: 'Zone B - South Bay' },
    { configurationDataId: 403, code: 'ZONE-C', name: 'Zone C - East Wing' },
    { configurationDataId: 404, code: 'ZONE-D', name: 'Zone D - West Wing' },
    { configurationDataId: 405, code: 'ZONE-E', name: 'Zone E - Central' },
  ];

  private dummySlots: any[] = [
    { configurationDataId: 501, code: 'SLOT-01', name: 'Slot 01' },
    { configurationDataId: 502, code: 'SLOT-02', name: 'Slot 02' },
    { configurationDataId: 503, code: 'SLOT-03', name: 'Slot 03' },
    { configurationDataId: 504, code: 'SLOT-04', name: 'Slot 04' },
    { configurationDataId: 505, code: 'SLOT-05', name: 'Slot 05' },
    { configurationDataId: 506, code: 'SLOT-06', name: 'Slot 06' },
  ];

  // ── Hardcoded Table Data ─────────────────────────────────────────────────────

  private hardcodedData: any[] = [
    {
      allocationId: 1,
      vinName: '1HGCM82633A004352',
      vinId: 301,
      zoneName: 'Zone A - North Bay',
      zoneId: 401,
      slotName: 'Slot 01',
      slotId: 501,
      parkedTime: new Date('2024-06-01T08:30:00'),
      remarks: 'PDI cleared, allocated',
      status: true
    },
    {
      allocationId: 2,
      vinName: '2T1BURHE0JC043821',
      vinId: 302,
      zoneName: 'Zone B - South Bay',
      zoneId: 402,
      slotName: 'Slot 03',
      slotId: 503,
      parkedTime: new Date('2024-06-02T10:15:00'),
      remarks: '',
      status: true
    },
    {
      allocationId: 3,
      vinName: '3VWFE21C04M000001',
      vinId: 303,
      zoneName: 'Zone C - East Wing',
      zoneId: 403,
      slotName: null,
      slotId: null,
      parkedTime: new Date('2024-06-03T09:00:00'),
      remarks: 'Slot not assigned yet',
      status: false
    },
    {
      allocationId: 4,
      vinName: '4T1BF3EK8AU126842',
      vinId: 304,
      zoneName: 'Zone A - North Bay',
      zoneId: 401,
      slotName: 'Slot 02',
      slotId: 502,
      parkedTime: new Date('2024-06-04T11:45:00'),
      remarks: '',
      status: true
    },
    {
      allocationId: 5,
      vinName: '5FNRL5H63GB033492',
      vinId: 305,
      zoneName: 'Zone D - West Wing',
      zoneId: 404,
      slotName: 'Slot 05',
      slotId: 505,
      parkedTime: new Date('2024-06-05T14:00:00'),
      remarks: 'Priority vehicle',
      status: true
    },
    {
      allocationId: 6,
      vinName: '6G1ZT54826F141234',
      vinId: 306,
      zoneName: 'Zone E - Central',
      zoneId: 405,
      slotName: null,
      slotId: null,
      parkedTime: new Date('2024-06-06T07:30:00'),
      remarks: '',
      status: false
    },
    {
      allocationId: 7,
      vinName: '1HGCM82633A004352',
      vinId: 301,
      zoneName: 'Zone B - South Bay',
      zoneId: 402,
      slotName: 'Slot 06',
      slotId: 506,
      parkedTime: new Date('2024-06-07T13:20:00'),
      remarks: 'Re-allocated',
      status: true
    },
    {
      allocationId: 8,
      vinName: '2T1BURHE0JC043821',
      vinId: 302,
      zoneName: 'Zone C - East Wing',
      zoneId: 403,
      slotName: 'Slot 04',
      slotId: 504,
      parkedTime: new Date('2024-06-08T16:00:00'),
      remarks: '',
      status: true
    },
  ];

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService
  ) { }

  ngOnInit() {
    this.initForms();
    this.vinList = this.dummyVins;
    this.zoneList = this.dummyZones;
    this.slotList = this.dummySlots;
    this.loadTableData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  private initForms() {
    this.bufferYardForm = this.fb.group({
      allocationId: [0],
      vinName: ['', Validators.required],
      vinId: [null],
      zoneName: ['', Validators.required],
      zoneId: [null],
      slotName: [''],   // Optional
      slotId: [null],
      parkedTime: [{ value: '', disabled: true }],
      status: [''],
      remarks: ['']
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  // ── Table Data ───────────────────────────────────────────────────────────────

  loadTableData() {
    const query = this.searchForm.get('searchQuery')?.value?.trim()?.toLowerCase() || '';
    const statusFilter = this.searchForm.get('statusFilter')?.value;

    let filtered = this.hardcodedData.filter(item => {
      const matchQuery = !query ||
        item.vinName.toLowerCase().includes(query) ||
        item.zoneName.toLowerCase().includes(query);
      const matchStatus = (statusFilter === '' || statusFilter === null || statusFilter === undefined)
        ? true
        : item.status === statusFilter;
      return matchQuery && matchStatus;
    });

    this.totalRows = filtered.length;
    const start = this.currentPage * this.pageSize;
    const end = start + this.pageSize;
    this.dataSource = new MatTableDataSource(filtered.slice(start, end));

    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length = this.totalRows;
    });
  }

  applyFilter() {
    this.currentPage = 0;
    this.loadTableData();
  }

  clearSearch() {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchForm.get('statusFilter')?.setValue('');
    this.applyFilter();
  }

  // ── Popups ───────────────────────────────────────────────────────────────────

  async openVinPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select VIN',
      data: this.vinList,
      displayFields: ['code', 'name'],
      columnHeaders: { code: 'VIN Code', name: 'VIN Number' },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });
    if (selected) {
      this.bufferYardForm.get('vinName').setValue(selected.name);
      this.bufferYardForm.get('vinId').setValue(selected.configurationDataId);
    }
  }

  clearVin() {
    this.bufferYardForm.get('vinName').reset();
    this.bufferYardForm.get('vinId').reset();
  }

  async openZonePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Zone',
      data: this.zoneList,
      displayFields: ['code', 'name'],
      columnHeaders: { code: 'Zone Code', name: 'Zone Name' },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });
    if (selected) {
      this.bufferYardForm.get('zoneName').setValue(selected.name);
      this.bufferYardForm.get('zoneId').setValue(selected.configurationDataId);
    }
  }

  clearZone() {
    this.bufferYardForm.get('zoneName').reset();
    this.bufferYardForm.get('zoneId').reset();
  }

  async openSlotPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Slot',
      data: this.slotList,
      displayFields: ['code', 'name'],
      columnHeaders: { code: 'Slot Code', name: 'Slot Name' },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });
    if (selected) {
      this.bufferYardForm.get('slotName').setValue(selected.name);
      this.bufferYardForm.get('slotId').setValue(selected.configurationDataId);
    }
  }

  clearSlot() {
    this.bufferYardForm.get('slotName').reset();
    this.bufferYardForm.get('slotId').reset();
  }

  // ── Edit / Close ─────────────────────────────────────────────────────────────

  editForm(allocation: any) {
    this.isEditMode = true;

    this.bufferYardForm.patchValue({
      allocationId: allocation.allocationId || 0,
      vinName: allocation.vinName || '',
      vinId: allocation.vinId || null,
      zoneName: allocation.zoneName || '',
      zoneId: allocation.zoneId || null,
      slotName: allocation.slotName || '',
      slotId: allocation.slotId || null,
      parkedTime: allocation.parkedTime
        ? new Date(allocation.parkedTime).toLocaleString()
        : '',
      status: allocation.status,
      remarks: allocation.remarks || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  closeForm() {
    this.isEditMode = false;
    this.bufferYardForm.reset();
  }

  // ── Save ─────────────────────────────────────────────────────────────────────

  saveAllocation() {
    if (this.bufferYardForm.invalid) {
      this.bufferYardForm.markAllAsTouched();
      return;
    }

    const formValue = this.bufferYardForm.getRawValue();

    if (this.isEditMode) {
      const idx = this.hardcodedData.findIndex(d => d.allocationId === formValue.allocationId);
      if (idx !== -1) {
        this.hardcodedData[idx] = {
          ...this.hardcodedData[idx],
          ...formValue,
          parkedTime: this.hardcodedData[idx].parkedTime // keep original parked time
        };
      }
      Swal.fire({
        icon: 'success', title: 'Success',
        text: 'Buffer Yard Allocation updated successfully.',
        position: 'top', allowOutsideClick: false
      }).then(r => { if (r.isConfirmed) { this.loadTableData(); this.closeForm(); } });
    } else {
      const newRecord = {
        ...formValue,
        allocationId: this.hardcodedData.length + 1,
        parkedTime: new Date(),   // Auto generated
        status: true
      };
      this.hardcodedData.unshift(newRecord);
      Swal.fire({
        icon: 'success', title: 'Success',
        text: 'Buffer Yard Allocation saved successfully.',
        position: 'top', allowOutsideClick: false
      }).then(r => { if (r.isConfirmed) { this.loadTableData(); this.closeForm(); } });
    }
  }

  // ── Delete ───────────────────────────────────────────────────────────────────

  deleteAllocation(allocation: any): void {
    Swal.fire({
      title: 'Delete Allocation?',
      text: `Do you really want to delete allocation for VIN: ${allocation.vinName || 'this record'}?`,
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        const totalItemsAfterDelete = this.paginator.length - 1;
        const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.paginator.pageSize) - 1;
        if (this.paginator.pageIndex > lastPageIndex) {
          this.currentPage = Math.max(0, lastPageIndex);
        }

        this.hardcodedData = this.hardcodedData.filter(d => d.allocationId !== allocation.allocationId);

        Swal.fire({
          icon: 'success', title: 'Success',
          text: 'Allocation has been deleted.',
          allowOutsideClick: false,
        }).then(r => { if (r.isConfirmed) { this.loadTableData(); } });
      }
    });
  }

  // ── Pagination ───────────────────────────────────────────────────────────────

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadTableData();
  }
}