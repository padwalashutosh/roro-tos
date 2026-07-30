import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SlotMasterService } from 'src/app/services/slot-master.service';
import { SlotMasterDto } from 'src/app/interface/request/slotMasterDto';
import { ZoneMasterDto } from 'src/app/interface/request/zoneMasterDto';

@Component({
  selector: 'app-slot-master',
  templateUrl: './slot-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class SlotMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'slotCode',
    'zone',
    'isOccupied',
    'isActive',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  isEditMode = false;
  selectedSlotId: number | null = null;

  slotForm!: FormGroup;
  searchForm!: FormGroup;

  zoneList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService,
    private slotService: SlotMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadDropdownData();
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

  private initForms(): void {
    this.slotForm = this.fb.group({
      slotId: [null],
      slotCode: ['', [Validators.required]],
      zone: ['', Validators.required],
      zoneId: [null, Validators.required],
      isActive: [true]
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  loadDropdownData(): void {
    this.slotService.getAllZones().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.zoneList = res.dataList || [];
        }
      },
      error: (error) => {
        console.error('Error loading zones:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading zones',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  loadData(): void {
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

    this.slotService.getAllPaginationSlotTableData(request).subscribe({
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
      error: (error) => {
        console.error('Error loading slot data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading slot data',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openZonePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Zone',
      data: this.zoneList,
      displayFields: ['zoneCode', 'zoneName'],
      columnHeaders: {
        zoneCode: 'Zone Code',
        zoneName: 'Zone Name',
      },
      valueField: 'zoneId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.slotForm.get('zone')?.setValue(selected.zoneCode + ' - ' + selected.zoneName);
      this.slotForm.get('zoneId')?.setValue(selected.zoneId);
    }
  }

  clearZone(): void {
    this.slotForm.get('zone')?.reset();
    this.slotForm.get('zoneId')?.reset();
  }

saveSlot(): void {
  if (this.slotForm.invalid) {
    this.slotForm.markAllAsTouched();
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

  const formValue = this.slotForm.value;

  const payload = new SlotMasterDto();
  payload.slotCode = formValue.slotCode;
  payload.zone     = { zoneId: formValue.zoneId } as ZoneMasterDto;

  if (this.isEditMode && this.selectedSlotId) {
    payload.slotId   = this.selectedSlotId;
    payload.isActive = formValue.isActive;

    this.slotService.updateSlot(payload).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Slot updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update slot.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating slot', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.slotService.addSlot(payload).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Slot added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add slot.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding slot', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: any): void {
    this.isEditMode = true;
    this.selectedSlotId = element.slotId;

    this.slotForm.patchValue({
      slotId: element.slotId,
      slotCode: element.slotCode,
      zone: element.zone ? (element.zone.zoneCode + ' - ' + element.zone.zoneName) : '',
      zoneId: element.zone?.zoneId || null,
      isActive: element.isActive
    });

    this.slotForm.get('slotCode')?.disable();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteSlot(element: any): void {
    const slotId = element.slotId;

    if (!slotId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Slot ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Slot?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.slotService.deleteSlot(slotId).subscribe({
          next: (response: any) => {
            const totalItemsAfterDelete = this.totalRows - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.pageSize) - 1;

            if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
              this.currentPage = lastPageIndex;
            } else if (totalItemsAfterDelete <= 0) {
              this.currentPage = 0;
            }

            if (response.status === 'OK') {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: response.message || 'Slot deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete slot.',
                position: 'top',
                allowOutsideClick: false,
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting slot',
              text: error.error?.message || error.message || 'An error occurred while deleting. Please try again.',
              position: 'top',
              allowOutsideClick: false,
            });
          }
        });
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch(): void {
    this.searchForm.patchValue({
      searchQuery: '',
      statusFilter: ''
    });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadData();
  }

  refreshData(): void {
    this.closeForm();
    this.clearSearch();
    this.loadData();
  }

  closeForm(): void {
    this.slotForm.reset({
      slotId: null,
      slotCode: '',
      zone: '',
      zoneId: null,
      isActive: true
    });

    this.slotForm.get('slotCode')?.enable();

    this.slotForm.markAsUntouched();
    this.slotForm.markAsPristine();

    Object.keys(this.slotForm.controls).forEach(key => {
      const control = this.slotForm.get(key);
      if (control) {
        control.setErrors(null);
        control.markAsUntouched();
        control.markAsPristine();
      }
    });

    this.isEditMode = false;
    this.selectedSlotId = null;
  }
}