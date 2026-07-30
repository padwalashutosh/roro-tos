import { Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { RFIDTaggingService } from 'src/app/services/rfid-tagging.service';

@Component({
  selector: 'app-rfid-tagging',
  templateUrl: './rfid-tagging.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class RFIDTaggingComponent implements OnInit {

  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno', 'rfidTagCode', 'vinName', 'tagType', 'placement', 'status', 'actions'
  ];

  rfidList: any[] = [];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();

  pageSize = 5;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows = 0;
  isEditMode = false;

  rfidForm!: FormGroup;
  searchForm!: FormGroup;

  /** All records fetched from Firestore — filtering/pagination done client-side */
  private allData: any[] = [];

  /** Firestore document id of the record being edited */
  private selectedDocId: string | null = null;

  // ── VIN master (replace with Firestore/API call as needed) ────────────────
  vinList: any[] = [
    { configurationDataId: 301, code: 'VIN-001', name: '1HGCM82633A004352' },
    { configurationDataId: 302, code: 'VIN-002', name: '2T1BURHE0JC043821' },
    { configurationDataId: 303, code: 'VIN-003', name: '3VWFE21C04M000001' },
    { configurationDataId: 304, code: 'VIN-004', name: '4T1BF3EK8AU126842' },
    { configurationDataId: 305, code: 'VIN-005', name: '5FNRL5H63GB033492' },
  ];

  constructor(
    private fb: FormBuilder,
    private sharedUtils: SharedUtilsService,
    private rfidService: RFIDTaggingService,
  ) { }

  // ─────────────────────────────────────────────────────────────────────────
  ngOnInit() {
    this.initForms();
    this.loadVIN();
    this.subscribeToFirestore();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  // ─── Forms ────────────────────────────────────────────────────────────────
  private initForms() {
    this.rfidForm = this.fb.group({
      rfidTagCode: ['', Validators.required],
      vinName: ['', Validators.required],
      vinId: [null],
      tagType: ['', Validators.required],
      placement: ['', Validators.required],
      status: [''],
      remarks: [''],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
    });
  }

  private loadVIN() {
    this.rfidService.getActiveRFID().subscribe(vin => {
      this.rfidList = (vin || []).sort((a, b) =>
        a.id?.localeCompare(b.id) || 0
      );
    });
  }

  async openUwbPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select UWB',
      data: this.rfidList,
      displayFields: ['rfidTagId'],
      columnHeaders: {
        rfidTagId: 'UWB',
      },
      valueField: 'rfidTagId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.rfidForm.get('rfidTagCode')?.setValue(selected.rfidTagId);
    }
  }

  clearUwbNo() {
    this.rfidForm.get('rfidTagCode')?.setValue('');
  }

  // ─── Firestore subscription ───────────────────────────────────────────────
  private subscribeToFirestore() {
    this.rfidService.getRfidTagList().subscribe((data: any[]) => {
      this.allData = data;
      this.applyFilter();
    });
  }

  // ─── Client-side filter + pagination ─────────────────────────────────────
  applyFilter() {
    this.currentPage = 0;
    this.renderTable();
  }

  private renderTable() {
    const query = (this.searchForm.get('searchQuery')?.value || '').trim().toLowerCase();
    const statusFilter = this.searchForm.get('statusFilter')?.value;

    let filtered = this.allData.filter(item => {
      const matchQuery = !query ||
        (item.rfidTagCode || '').toLowerCase().includes(query) ||
        (item.vinName || '').toLowerCase().includes(query);

      const matchStatus =
        statusFilter === '' || statusFilter === null || statusFilter === undefined
          ? true
          : item.status === statusFilter;

      return matchQuery && matchStatus;
    });

    this.totalRows = filtered.length;
    const start = this.currentPage * this.pageSize;
    this.dataSource = new MatTableDataSource(filtered.slice(start, start + this.pageSize));

    setTimeout(() => {
      this.paginator.pageIndex = this.currentPage;
      this.paginator.length = this.totalRows;
    });
  }

  clearSearch() {
    this.searchForm.reset({ searchQuery: '', statusFilter: '' });
    this.applyFilter();
  }

  // ─── VIN popup ────────────────────────────────────────────────────────────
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
      this.rfidForm.get('vinName')?.setValue(selected.name);
      this.rfidForm.get('vinId')?.setValue(selected.configurationDataId);
    }
  }

  clearVin() {
    this.rfidForm.get('vinName')?.reset();
    this.rfidForm.get('vinId')?.reset();
  }

  // ─── Save / Update ────────────────────────────────────────────────────────
  saveRfidTag() {
    if (this.rfidForm.invalid) {
      this.rfidForm.markAllAsTouched();
      return;
    }

    const formValue = this.rfidForm.getRawValue();

    if (this.isEditMode && this.selectedDocId) {
      // ── UPDATE ──
      this.rfidService.updateRfidTagging(this.selectedDocId, formValue)
        .then(() => {
          Swal.fire({
            icon: 'success', title: 'Success',
            text: 'UWB Tag updated successfully.',
            position: 'top', allowOutsideClick: false,
          }).then(r => { if (r.isConfirmed) this.closeForm(); });
        })
        .catch(err => Swal.fire('Error', err.message, 'error'));

    } else {
      // ── ADD ──
      const dto = { ...formValue, status: true };
      this.rfidService.addRfidTagging(dto)
        .then(() => {
          Swal.fire({
            icon: 'success', title: 'Success',
            text: 'UWB Tag added successfully.',
            position: 'top', allowOutsideClick: false,
          }).then(r => { if (r.isConfirmed) this.closeForm(); });
        })
        .catch(err => Swal.fire('Error', err.message, 'error'));
    }
  }

  // ─── Edit ─────────────────────────────────────────────────────────────────
  editForm(tag: any) {
    this.isEditMode = true;
    this.selectedDocId = tag.id;          // Firestore document id (idField: 'id')

    this.rfidForm.get('rfidTagCode')?.disable();

    this.rfidForm.patchValue({
      rfidTagCode: tag.rfidTagCode || '',
      vinName: tag.vinName || '',
      vinId: tag.vinId ?? null,
      tagType: tag.tagType || '',
      placement: tag.placement || '',
      status: tag.status,
      remarks: tag.remarks || '',
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ─── Delete ───────────────────────────────────────────────────────────────
  deleteRfidTag(tag: any) {
    Swal.fire({
      title: 'Delete UWB Tag?',
      text: `Do you really want to delete the tag: ${tag.rfidTagCode || 'this tag'}?`,
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then(result => {
      if (result.isConfirmed) {
        this.rfidService.deleteRfidTagging(tag.id)
          .then(() =>
            Swal.fire({
              icon: 'success', title: 'Deleted',
              text: 'UWB Tag has been deleted.',
              allowOutsideClick: false,
            })
          )
          .catch(err => Swal.fire('Error', err.message, 'error'));
      }
    });
  }

  // ─── Close / Reset ────────────────────────────────────────────────────────
  closeForm() {
    this.isEditMode = false;
    this.selectedDocId = null;
    this.rfidForm.reset();
    this.rfidForm.get('rfidTagCode')?.enable();
  }

  // ─── Pagination ───────────────────────────────────────────────────────────
  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.renderTable();
  }
}