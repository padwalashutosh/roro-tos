import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { ZoneMasterService } from '../../../services/zone-master.service';

@Component({
  selector: 'app-zone-master',
  templateUrl: './zone-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class ZoneMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'zoneCode',
    'zoneName',
    'zoneType',
    'yardName',
    'capacity',
    'activeStatus',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedZoneId: number | null = null;

  zoneForm!: FormGroup;
  searchForm!: FormGroup;

  zoneTypeList: any[] = [];
  yardList: any[] = [];           // ── NEW

  constructor(
    private fb: FormBuilder,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private zoneService: ZoneMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadZoneTypes();
    this.loadYards();             // ── NEW
    this.loadData();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  // ────────────────────────────────────────────────
  //  Forms
  // ────────────────────────────────────────────────

  private initForms() {
    this.zoneForm = this.fb.group({
      zoneId: [null],
      zoneCode: ['', [Validators.required]],
      zoneName: ['', [Validators.required]],
      zoneType: ['', Validators.required],
      zoneTypeId: [null, Validators.required],
      capacity: ['', [Validators.required, Validators.min(1)]],
      // ── NEW: yard fields ──
      yardDisplay: ['', Validators.required],
      yardId: [null, Validators.required],
      // ─────────────────────
      activeStatus: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  // ────────────────────────────────────────────────
  //  Dropdowns
  // ────────────────────────────────────────────────

  loadZoneTypes(): void {
    this.zoneService.getZoneTypes().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.zoneTypeList = res.data?.configurationDataSets || [];
        }
      },
      error: (error) => console.error('Error loading zone types:', error)
    });
  }

  // ── NEW ──────────────────────────────────────────
  loadYards(): void {
    this.zoneService.getYards().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.yardList = res.dataList || [];
        }
      },
      error: (error) => console.error('Error loading yards:', error)
    });
  }

  // ────────────────────────────────────────────────
  //  Popup Selectors
  // ────────────────────────────────────────────────

  async openZoneTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Zone Type',
      data: this.zoneTypeList,
      displayFields: ['code', 'name'],
      columnHeaders: { code: 'Code', name: 'Name' },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.zoneForm.get('zoneType')!.setValue(selected.code + ' - ' + selected.name);
      this.zoneForm.get('zoneTypeId')!.setValue(selected.configurationDataId);
    }
  }

  clearZoneType() {
    this.zoneForm.get('zoneType')!.reset();
    this.zoneForm.get('zoneTypeId')!.reset();
  }

  // ── NEW ──────────────────────────────────────────
  async openYardPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Yard',
      data: this.yardList,
      displayFields: ['yardCode', 'yardName', 'yardType.name'],
      columnHeaders: {
        yardCode: 'Yard Code',
        yardName: 'Yard Name',
        'yardType.name': 'Yard Type',
      },
      valueField: 'yardId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.zoneForm.get('yardDisplay')!.setValue(
        `${selected.yardCode} - ${selected.yardName}`
      );
      this.zoneForm.get('yardId')!.setValue(selected.yardId);
    }
  }

  clearYard() {
    this.zoneForm.get('yardDisplay')!.reset();
    this.zoneForm.get('yardId')!.reset();
  }

  // ────────────────────────────────────────────────
  //  Load Table Data
  // ────────────────────────────────────────────────

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  loadData() {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    request.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());

    const statusValue = this.searchForm.get('statusFilter')?.value;
    if (statusValue !== '' && statusValue !== undefined && statusValue !== null) {
      if (typeof statusValue === 'boolean') {
        request.status = statusValue;
      } else if (typeof statusValue === 'string') {
        request.status = statusValue === 'true' ? true :
          statusValue === 'false' ? false : null;
      }
    } else {
      request.status = null;
    }

    this.zoneService.getAllPaginationZoneTableData(request).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.dataSource.data = response.dataList || [];
          this.totalRows = response.pageData?.totalElements || 0;
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.pageData?.totalElements || 0;
          });
        } else {
          this.dataSource.data = [];
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
        }
      },
      error: (error) => console.error('Error loading zone data:', error)
    });
  }

  // ────────────────────────────────────────────────
  //  Save / Update
  // ────────────────────────────────────────────────

  saveZone() {
    if (this.zoneForm.invalid) {
      this.zoneForm.markAllAsTouched();
      Swal.fire({
        icon: 'error',
        title: 'Missing Information',
        text: 'Please fill all required fields marked in red.',
        position: 'top',
        confirmButtonText: 'OK',
        allowOutsideClick: false,
      });
      return;
    }

    const formValue = this.zoneForm.value;

    const payload: any = {
      zoneCode: formValue.zoneCode,
      zoneName: formValue.zoneName,
      zoneTypeId: formValue.zoneTypeId,
      capacity: formValue.capacity,
      //activeStatus: formValue.activeStatus,
      yardId: formValue.yardId,          // ── NEW
    };

    if (this.isEditMode && this.selectedZoneId) {
      payload.zoneId = this.selectedZoneId;
       payload.activeStatus = formValue.activeStatus;

      this.zoneService.updateZone(payload).subscribe({
        next: (response) => {
          if (response.status === 'OK') {
            Swal.fire({
              position: 'top', icon: 'success', title: 'Success',
              text: response.message || 'Zone updated successfully!',
              allowOutsideClick: false,
            }).then(() => { this.loadData(); this.closeForm(); });
          } else {
            Swal.fire({
              position: 'top', icon: 'error', title: 'Error',
              text: response.message || 'Failed to update zone.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => console.error('Error updating zone:', error)
      });

    } else {
      this.zoneService.addZone(payload).subscribe({
        next: (response) => {
          if (response.status === 'CREATED') {
            Swal.fire({
              position: 'top', icon: 'success', title: 'Success',
              text: response.message || 'Zone added successfully!',
              allowOutsideClick: false,
            }).then(() => { this.loadData(); this.closeForm(); });
          } else {
            Swal.fire({
              position: 'top', icon: 'error', title: 'Error',
              text: response.message || 'Failed to add zone.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => console.error('Error adding zone:', error)
      });
    }
  }

  // ────────────────────────────────────────────────
  //  Edit
  // ────────────────────────────────────────────────

  editForm(element: any) {
    this.isEditMode = true;
    this.selectedZoneId = element.zoneId;

    // ── Build yard display label ──
    const yard = element.yard;
    const yardDisplay = yard
      ? `${yard.yardCode} - ${yard.yardName}`
      : '';

    this.zoneForm.patchValue({
      zoneId: element.zoneId,
      zoneCode: element.zoneCode,
      zoneName: element.zoneName,
      zoneType: element.zoneType
        ? `${element.zoneType.code} - ${element.zoneType.name}`
        : '',
      zoneTypeId: element.zoneType?.configurationDataId || null,
      capacity: element.capacity,
      activeStatus: element.activeStatus,
      yardDisplay,                          // ── NEW
      yardId: yard?.yardId || null,         // ── NEW
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ────────────────────────────────────────────────
  //  Delete
  // ────────────────────────────────────────────────

  deleteZone(element: any) {
    const zoneId = element.zoneId;

    if (!zoneId) {
      Swal.fire({
        icon: 'error', title: 'Error',
        text: 'Zone ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Zone?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        const totalAfterDelete = this.totalRows - 1;
        const lastPageIndex = Math.ceil(totalAfterDelete / this.pageSize) - 1;

        if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
          this.currentPage = lastPageIndex;
        } else if (totalAfterDelete <= 0) {
          this.currentPage = 0;
        }

        this.zoneService.deleteZone(zoneId).subscribe({
          next: (response: any) => {
            if (response.status === 'OK') {
              Swal.fire({
                icon: 'success', title: 'Success',
                text: response.message || 'Zone deleted successfully!',
                allowOutsideClick: false,
              }).then(() => { this.loadData(); this.closeForm(); });
            } else {
              Swal.fire({
                icon: 'error', title: 'Error',
                text: response.message || 'Failed to delete zone.',
                position: 'top', allowOutsideClick: false
              });
            }
          },
          error: (error) => console.error('Error during deletion:', error)
        });
      }
    });
  }

  // ────────────────────────────────────────────────
  //  Filter / Pagination / Reset
  // ────────────────────────────────────────────────

  applyFilter() {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch() {
    this.searchForm.patchValue({ searchQuery: '', statusFilter: '' });
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  refreshData() {
    this.closeForm();
    this.clearSearch();
    this.loadData();
  }

  closeForm() {
    this.zoneForm.reset({
      zoneId: null,
      zoneCode: '',
      zoneName: '',
      zoneType: '',
      zoneTypeId: null,
      capacity: '',
      yardDisplay: '',      // ── NEW
      yardId: null,         // ── NEW
      activeStatus: true
    });

    this.zoneForm.markAsUntouched();
    this.zoneForm.markAsPristine();

    Object.keys(this.zoneForm.controls).forEach(key => {
      const control = this.zoneForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });

    this.isEditMode = false;
    this.selectedZoneId = null;
  }
}