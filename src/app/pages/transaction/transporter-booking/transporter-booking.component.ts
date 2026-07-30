import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit, OnDestroy } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { TransporterBookingService } from 'src/app/services/transporter-booking.service';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-transporter-booking',
  templateUrl: './transporter-booking.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class TransporterBookingComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno', 'trailerNo', 'transporterName', 'driverName',
    'startDate',
    'tripStatus', 'isTripCancelled', 'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100];

  isEditMode = false;
  isViewMode = false;
  selectedTripId: number | null = null;

  bookingForm!: FormGroup;
  searchForm!: FormGroup;

  trailerList: any[] = [];
  driverList: any[] = [];
  tripStatusList: any[] = [];
  vehicleList: any[] = [];

  minDateTime: Date = new Date();

  // ── Excel / Manual toggle ──────────────────────────────
  /** 'manual' | 'excel' — only shown in add mode, hidden in edit/view */
  vinEntryMode: 'manual' | 'excel' | null = null;
  selectedExcelFile: File | null = null;
  excelFileName: string = '';
  showVinValidationError: boolean = false;
  showExcelValidationError: boolean = false;
  // ──────────────────────────────────────────────────────

  private loggedInTransporterId: number | null = null;

  /**
   * Prevents syncVinRows from wiping rows while we are programmatically
   * patching the form (edit / view).
   */
  private isPatchingForm = false;

  /**
   * Snapshot of VIN row values taken just BEFORE the user changes
   * totalNosOfVehicles in edit mode, so existing rows are preserved.
   */

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private sharedUtils: SharedUtilsService,
    private bookingService: TransporterBookingService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const userDto = this.authService.userDetailsWithMenuApiListDto?.user;
    this.loggedInTransporterId = userDto?.transporter?.transporterId ?? null;

    this.initForms();
    this.loadDropdownData();
    this.loadBookings();

    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => this.applyFilter());

    // Watch totalNosOfVehicles — sync vehicleBlockForTrip AND VIN rows
    this.bookingForm.get('totalNosOfVehicles')?.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(value => {
        this.bookingForm.get('vehicleBlockForTrip')?.setValue(value, { emitEvent: false });
        // In edit mode: preserve existing filled rows, only add/remove from the end
        // In add mode: normal sync (vinEntryMode gate handles null/excel)
        if (!this.isPatchingForm) {
          this.syncVinRows(value);
        }
      });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  downloadTemplate(): void {
  this.bookingService.downloadTemplate().subscribe({
    next: (blob: Blob) => {

      const fileURL = window.URL.createObjectURL(blob);

      const link = document.createElement('a');
      link.href = fileURL;
      link.download = 'Transporter_Booking_Format.xlsx';

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(fileURL);
    },
    error: (err) => {
      Swal.fire({
        position: 'top',
        icon: 'error',
        title: 'Download Failed',
        text: err?.message || 'Unable to download template.',
        allowOutsideClick: false
      });
    }
  });
}

  // ────────────────────────────────────────────────
  //   Manual / Excel toggle (add mode only)
  // ────────────────────────────────────────────────

  /**
   * Called when user clicks Manual / Excel radio buttons.
   * Clears excel file & resets VIN rows when switching.
   */
  setVinEntryMode(mode: 'manual' | 'excel' | null): void {
    if (this.vinEntryMode === mode) return;
    this.vinEntryMode = mode;
    this.selectedExcelFile = null;
    this.excelFileName = '';

    // Reset validation flags on switch
    this.showVinValidationError = false;
    this.showExcelValidationError = false;

    // Re-sync rows so manual rows match the current count
    if (mode === 'manual') {
      const count = this.bookingForm.get('totalNosOfVehicles')?.value;
      this.syncVinRows(count);
    } else {
      // Excel mode — clear VIN rows, they are not needed
      while (this.citiesFormArray.length > 0) {
        this.citiesFormArray.removeAt(0);
      }
    }
  }

  onExcelFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedExcelFile = input.files[0];
      this.excelFileName = this.selectedExcelFile.name;
      this.showExcelValidationError = false;  // clear error once file chosen
    }
  }

  clearExcelFile(): void {
    this.selectedExcelFile = null;
    this.excelFileName = '';
  }

  // ────────────────────────────────────────────────
  //   Sync VIN rows to count  (BUG FIX included)
  // ────────────────────────────────────────────────

  private syncVinRows(count: any): void {
    // In excel mode or no mode selected yet, we don't need manual rows
    if (this.vinEntryMode === 'excel' || this.vinEntryMode === null) return;

    const total = Math.floor(Number(count));
    if (!total || total <= 0) {
      // In edit mode never wipe rows — user may have mis-typed temporarily
      if (!this.isEditMode) {
        while (this.citiesFormArray.length > 0) {
          this.citiesFormArray.removeAt(0);
        }
      }
      return;
    }

    const current = this.citiesFormArray.length;

    if (total > current) {
      // Always safe: just push empty rows for the extra slots
      // Existing rows with patched data are completely untouched ✅
      for (let i = current; i < total; i++) {
        this.citiesFormArray.push(this.createCityGroup());
      }
    } else if (total < current) {
      // Remove only from the END so filled rows at the top are kept ✅
      for (let i = current - 1; i >= total; i--) {
        this.citiesFormArray.removeAt(i);
      }
    }
    // If total === current, nothing changes ✅
  }

  // ────────────────────────────────────────────────
  //   Form Initialization
  // ────────────────────────────────────────────────

  private initForms() {
    this.bookingForm = this.fb.group({
      transpTripId: [null],
      bookingNo: [null],

      trailerDisplay: ['', Validators.required],
      trailerId: [null, Validators.required],

      driverDisplay: ['', Validators.required],
      driverId: [null, Validators.required],

      helperName: ['', Validators.required],

      vehiclePortEnteringDateTime: [null, Validators.required],

      totalNosOfVehicles: [null, [Validators.required, Validators.min(1)]],

      vehicleBlockForTrip: [{ value: null, disabled: true }],

      cities: this.fb.array([])
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  private createCityGroup(): FormGroup {
    return this.fb.group({
      vinDisplay: ['', Validators.required],
      vehicleId: [null, Validators.required],
      make: [{ value: '', disabled: true }],
      model: [{ value: '', disabled: true }],
    });
  }

  get citiesFormArray(): FormArray {
    return this.bookingForm.get('cities') as FormArray;
  }

  getCityFormGroup(index: number): FormGroup {
    return this.citiesFormArray.at(index) as FormGroup;
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  // ────────────────────────────────────────────────
  //   Load Dropdown Data
  // ────────────────────────────────────────────────

  private loadAllDropdowns(): void {
    this.loadTrailers();
    this.loadDrivers();
    this.loadTripStatus();
    this.loadVehicles();
  }

  private loadDropdownData() {
    this.loadAllDropdowns();
  }

  private loadTrailers() {
    this.bookingService.getTrailers().subscribe({
      next: (response) => {
        if (response.status === 'OK') this.trailerList = response.dataList || [];
      },
      error: (error) => console.error('Error loading trailers:', error)
    });
  }

  private loadDrivers() {
    this.bookingService.getDrivers().subscribe({
      next: (response) => {
        if (response.status === 'OK') this.driverList = response.dataList || [];
      },
      error: (error) => console.error('Error loading drivers:', error)
    });
  }

  private loadTripStatus() {
    this.bookingService.getTripStatus().subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.tripStatusList = response.data?.configurationDataSets || [];
        }
      },
      error: (error) => console.error('Error loading trip status:', error)
    });
  }

  private loadVehicles() {
    this.vehicleList = [];
    this.bookingService.getVehicles().subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          this.vehicleList = response.dataList || [];
        }
      },
      error: (error) => {
        this.vehicleList = [];
        console.error('Error loading vehicles:', error);
      }
    });
  }

  // ────────────────────────────────────────────────
  //   Popup Selection Methods
  // ────────────────────────────────────────────────

  async openTrailerPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Trailer',
      data: this.trailerList,
      displayFields: ['trailerNumber'],
      columnHeaders: { trailerNumber: 'Trailer Number' },
      valueField: 'trailerId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.bookingForm.get('trailerDisplay')?.setValue(selected.trailerNumber);
      this.bookingForm.get('trailerId')?.setValue(selected.trailerId);
    }
  }

  clearTrailer() {
    this.bookingForm.get('trailerDisplay')?.reset();
    this.bookingForm.get('trailerId')?.reset();
  }

  async openDriverPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Driver',
      data: this.driverList,
      displayFields: ['driverName'],
      columnHeaders: { driverName: 'Driver Name' },
      valueField: 'driverId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.bookingForm.get('driverDisplay')?.setValue(selected.driverName);
      this.bookingForm.get('driverId')?.setValue(selected.driverId);
    }
  }

  clearDriver() {
    this.bookingForm.get('driverDisplay')?.reset();
    this.bookingForm.get('driverId')?.reset();
  }

  async openVehiclePopup(index: number) {
    const selectedVehicleIds = this.citiesFormArray.controls
      .map(ctrl => ctrl.get('vehicleId')?.value)
      .filter(id => id);

    const currentVehicleId = this.getCityFormGroup(index).get('vehicleId')?.value;

    const filteredVehicles = this.vehicleList.filter(vehicle =>
      !selectedVehicleIds.includes(vehicle.vehicleId) || vehicle.vehicleId === currentVehicleId
    );

    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select VIN',
      data: filteredVehicles,
      displayFields: ['vin'],
      columnHeaders: { vin: 'VIN Number' },
      valueField: 'vehicleId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.getCityFormGroup(index).get('vinDisplay')?.setValue(selected.vin);
      this.getCityFormGroup(index).get('vehicleId')?.setValue(selected.vehicleId);

      this.bookingService.getVehicleById(selected.vehicleId).subscribe({
        next: (response) => {
          if (response.status === 'OK' && response.data) {
            const vehicle = response.data;
            this.getCityFormGroup(index).get('make')?.setValue(vehicle.make?.name || '');
            this.getCityFormGroup(index).get('model')?.setValue(vehicle.model?.name || '');
          }
        }
      });
    }
  }

  clearVehicle(index: number) {
    this.getCityFormGroup(index).get('vinDisplay')?.reset();
    this.getCityFormGroup(index).get('vehicleId')?.reset();
    this.getCityFormGroup(index).get('make')?.reset();
    this.getCityFormGroup(index).get('model')?.reset();
  }

  addCitySection(): void {
    this.citiesFormArray.push(this.createCityGroup());
  }

  removeCitySection(index: number): void {
    if (this.citiesFormArray.length > 1) {
      this.citiesFormArray.removeAt(index);
    }
  }

  // ────────────────────────────────────────────────
  //   Load Bookings
  // ────────────────────────────────────────────────

  loadBookings() {
    const request: any = { page: this.currentPage, size: this.pageSize };

    const searchQuery = this.searchForm.get('searchQuery')?.value?.trim();
    if (searchQuery) request.query = searchQuery;

    const statusValue = Number(this.searchForm.get('statusFilter')?.value);
    if (statusValue) request.tripStatus = statusValue;

    this.bookingService.searchBookings(request).subscribe({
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
          this.totalRows = 0;
        }
      },
      error: (error) => console.error('Error loading bookings:', error)
    });
  }

  // ────────────────────────────────────────────────
  //   Save / Update Booking
  // ────────────────────────────────────────────────

  saveBooking() {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      Swal.fire({
        icon: 'error', title: 'Missing Information',
        text: 'Please fill all required fields marked in red.',
        position: 'top', confirmButtonText: 'OK', allowOutsideClick: false,
      });
      return;
    }

    // Reset inline validation flags before re-checking
    this.showVinValidationError = false;
    this.showExcelValidationError = false;

    // In add mode, user must pick Manual or Excel before saving
    if (!this.isEditMode && this.vinEntryMode === null) {
      Swal.fire({
        icon: 'warning', title: 'Select Entry Type',
        text: 'Please select Manual Entry or Upload Excel for VIN details.',
        position: 'top', confirmButtonText: 'OK', allowOutsideClick: false,
      });
      return;
    }

    // In add mode with excel selected, validate file is chosen
    if (!this.isEditMode && this.vinEntryMode === 'excel' && !this.selectedExcelFile) {
      this.showExcelValidationError = true;
      return;
    }

    const formValue = this.bookingForm.getRawValue();

    // In add mode with manual selected, validate all VINs are filled
    if (!this.isEditMode && this.vinEntryMode === 'manual') {
      const anyMissing = formValue.cities.some((c: any) => !c.vehicleId);
      if (anyMissing) {
        this.showVinValidationError = true;
        this.bookingForm.markAllAsTouched();
        return;
      }
    }

    // Duplicate VIN check (manual mode + edit mode)
    if ((!this.isEditMode && this.vinEntryMode === 'manual') || this.isEditMode) {
      const vehicleIds = formValue.cities
        .map((c: any) => c.vehicleId)
        .filter((id: any) => id);

      const hasDuplicates = new Set(vehicleIds).size !== vehicleIds.length;

      if (hasDuplicates) {
        Swal.fire({
          icon: 'error',
          title: 'Duplicate VIN',
          text: 'Same VIN cannot be selected multiple times.',
          position: 'top',
          allowOutsideClick: false,
        });
        return;
      }
    }

    let vehiclePortEnteringDateTime = null;
    if (formValue.vehiclePortEnteringDateTime) {
      vehiclePortEnteringDateTime = formValue.vehiclePortEnteringDateTime instanceof Date
        ? formValue.vehiclePortEnteringDateTime.toISOString()
        : formValue.vehiclePortEnteringDateTime;
    }

    // Determine isExcelUpload flag:
    // - In edit mode: always false (no toggle shown)
    // - In add mode: based on vinEntryMode
    const isExcelUpload = !this.isEditMode && this.vinEntryMode === 'excel';

    const payload: any = {
      isExcelUpload,
      transpTripRegistrationsDto: {
        trailer: { trailerId: formValue.trailerId },

        transporters: this.loggedInTransporterId
          ? { transporterId: this.loggedInTransporterId }
          : undefined,

        helperName: formValue.helperName || undefined,
        vehiclePortEnteringDateTime,
        totalNosOfVehicles: formValue.totalNosOfVehicles
          ? Number(formValue.totalNosOfVehicles) : undefined,
        vehicleBlockForTrip: formValue.vehicleBlockForTrip
          ? Number(formValue.vehicleBlockForTrip) : undefined,
        remark: formValue.remark || undefined
      },
      vehicles: []
    };

    if (formValue.driverId) {
      payload.transpTripRegistrationsDto.driver = { driverId: formValue.driverId };
    }

    // Attach vehicles only when manual entry (or edit mode)
    if (isExcelUpload) {
      // No vehicles array — backend will read from Excel
      delete payload.vehicles;
    } else if (formValue.cities?.length > 0) {
      payload.vehicles = formValue.cities
        .filter((city: any) => city.vehicleId)
        .map((city: any) => ({ vehicleId: city.vehicleId }));
    }

    // ── Edit mode ────────────────────────────────
    if (this.isEditMode && this.selectedTripId) {
      payload.transpTripRegistrationsDto.transpTripId = this.selectedTripId;

      this.bookingService.updateBooking(payload).subscribe({
        next: (response) => {
          if (response.status === 'OK') {
            Swal.fire({
              position: 'top', icon: 'success', title: 'Success',
              text: response.message || 'Booking updated successfully!',
              allowOutsideClick: false,
            }).then(() => {
              this.loadAllDropdowns();
              this.loadBookings();
              this.closeForm();
            });
          } else {
            Swal.fire({
              position: 'top', icon: 'error', title: 'Error',
              text: response.message || 'Failed to update booking.',
              allowOutsideClick: false,
            });
          }
        },
        error: (error) => console.error('Error updating booking:', error)
      });

    // ── Add mode ─────────────────────────────────
    } else {
      if (isExcelUpload && this.selectedExcelFile) {
        // Send as multipart/form-data so backend can read the Excel
        const formData = new FormData();
        formData.append('file', this.selectedExcelFile);
        formData.append('request', JSON.stringify(payload));

        this.bookingService.addBookingWithExcel(formData).subscribe({
          next: (response) => {
            if (response.status === 'CREATED') {
              Swal.fire({
                position: 'top', icon: 'success', title: 'Success',
                text: response.message || 'Booking added successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadAllDropdowns();
                this.loadBookings();
                this.closeForm();
              });
            } else {
              Swal.fire({
                position: 'top', icon: 'error', title: 'Error',
                text: response.message || 'Failed to add booking.',
                allowOutsideClick: false,
              });
            }
          },
          error: (error) => console.error('Error adding booking with excel:', error)
        });

      } else {
        this.bookingService.addBooking(payload).subscribe({
          next: (response) => {
            if (response.status === 'CREATED') {
              Swal.fire({
                position: 'top', icon: 'success', title: 'Success',
                text: response.message || 'Booking added successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadAllDropdowns();
                this.loadBookings();
                this.closeForm();
              });
            } else {
              Swal.fire({
                position: 'top', icon: 'error', title: 'Error',
                text: response.message || 'Failed to add booking.',
                allowOutsideClick: false,
              });
            }
          },
          error: (error) => console.error('Error adding booking:', error)
        });
      }
    }
  }

  // ────────────────────────────────────────────────
  //   Edit Booking  (BUG FIX: rows preserved on count change)
  // ────────────────────────────────────────────────

  editBooking(element: any) {
    this.isViewMode = false;
    this.isEditMode = true;

    // Reset toggle state — no toggle shown in edit/view
    this.vinEntryMode = 'manual';
    this.selectedExcelFile = null;
    this.excelFileName = '';

    const dto = element.transpTripRegistrationsDto;
    const vehicles = element.vehicles || [];

    this.selectedTripId = dto.transpTripId;

    this.isPatchingForm = true;

    while (this.citiesFormArray.length > 0) this.citiesFormArray.removeAt(0);

    this.bookingForm.patchValue({
      transpTripId: dto.transpTripId,
      bookingNo: dto.bookingNo,
      trailerDisplay: dto.trailer?.trailerNumber || '',
      trailerId: dto.trailer?.trailerId || null,
      driverDisplay: dto.driver?.driverName || '',
      driverId: dto.driver?.driverId || null,
      helperName: dto.helperName || '',
      vehiclePortEnteringDateTime: dto.vehiclePortEnteringDateTime
        ? new Date(dto.vehiclePortEnteringDateTime) : null,
      totalNosOfVehicles: dto.totalNosOfVehicles,
      vehicleBlockForTrip: dto.vehicleBlockForTrip,
      remark: dto.remark || ''
    });

    if (vehicles.length > 0) {
      // Keep isPatchingForm = true until ALL async vehicle calls finish
      // so syncVinRows cannot run while rows are still being populated
      let pending = vehicles.length;

      vehicles.forEach((vehicle: any) => {
        const group = this.createCityGroup();
        this.citiesFormArray.push(group); // push immediately to reserve the slot

        this.bookingService.getVehicleById(vehicle.vehicleId).subscribe({
          next: (response) => {
            if (response.status === 'OK' && response.data) {
              const v = response.data;
              group.patchValue({
                vinDisplay: v.vin || '',
                vehicleId: v.vehicleId,
                make: v.make?.name || '',
                model: v.model?.name || ''
              });
            }
          },
          error: () => group.patchValue({ vehicleId: vehicle.vehicleId }),
          complete: () => {
            pending--;
            if (pending === 0) {
              // All done — now allow syncVinRows to react to count changes
              this.isPatchingForm = false;
              this.bookingForm.enable();
            }
          }
        });
      });
    } else {
      const count = dto.totalNosOfVehicles || 1;
      for (let i = 0; i < count; i++) {
        this.citiesFormArray.push(this.createCityGroup());
      }
      this.isPatchingForm = false;
      this.bookingForm.enable();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ────────────────────────────────────────────────
  //   View Booking (Read-only)
  // ────────────────────────────────────────────────

  viewBooking(element: any) {
    this.isViewMode = true;
    this.isEditMode = false;

    // Reset toggle state — no toggle shown in view mode
    this.vinEntryMode = 'manual';
    this.selectedExcelFile = null;
    this.excelFileName = '';

    const dto = element.transpTripRegistrationsDto;
    const vehicles = element.vehicles || [];

    this.selectedTripId = dto.transpTripId;

    this.isPatchingForm = true;

    while (this.citiesFormArray.length > 0) this.citiesFormArray.removeAt(0);

    this.bookingForm.patchValue({
      transpTripId: dto.transpTripId,
      bookingNo: dto.bookingNo,
      trailerDisplay: dto.trailer?.trailerNumber || '',
      trailerId: dto.trailer?.trailerId || null,
      driverDisplay: dto.driver?.driverName || '',
      driverId: dto.driver?.driverId || null,
      helperName: dto.helperName || '',
      vehiclePortEnteringDateTime: dto.vehiclePortEnteringDateTime
        ? new Date(dto.vehiclePortEnteringDateTime) : null,
      totalNosOfVehicles: dto.totalNosOfVehicles,
      vehicleBlockForTrip: dto.vehicleBlockForTrip,
      remark: dto.remark || ''
    });

    if (vehicles.length > 0) {
      vehicles.forEach((vehicle: any) => {
        const group = this.createCityGroup();
        this.bookingService.getVehicleById(vehicle.vehicleId).subscribe({
          next: (response) => {
            if (response.status === 'OK' && response.data) {
              const v = response.data;
              group.patchValue({
                vinDisplay: v.vin || '',
                vehicleId: v.vehicleId,
                make: v.make?.name || '',
                model: v.model?.name || ''
              });
            }
          },
          error: () => group.patchValue({ vehicleId: vehicle.vehicleId })
        });
        this.citiesFormArray.push(group);
      });
    } else {
      const count = dto.totalNosOfVehicles || 1;
      for (let i = 0; i < count; i++) {
        this.citiesFormArray.push(this.createCityGroup());
      }
    }

    this.isPatchingForm = false;

    this.bookingForm.disable();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ────────────────────────────────────────────────
  //   Cancel / Delete Booking
  // ────────────────────────────────────────────────

  cancelBooking(element: any) {
    const tripId = element.transpTripRegistrationsDto.transpTripId;

    if (!tripId) {
      Swal.fire({
        icon: 'error', title: 'Error',
        text: 'Booking ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this booking?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        const totalItemsAfterDelete = this.totalRows - 1;
        const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.pageSize) - 1;

        if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
          this.currentPage = lastPageIndex;
        } else if (totalItemsAfterDelete <= 0) {
          this.currentPage = 0;
        }

        this.bookingService.deleteBooking(tripId).subscribe({
          next: (response) => {
            if (response.status === 'OK') {
              Swal.fire({
                icon: 'success', title: 'Success',
                text: response.message || 'Booking deleted successfully!',
                allowOutsideClick: false,
              }).then(() => { this.loadBookings(); this.closeForm(); });
            } else {
              Swal.fire({
                icon: 'error', title: 'Error',
                text: response.message || 'Failed to delete booking.',
                position: 'top', allowOutsideClick: false,
              });
            }
          },
          error: (error) => console.error('Error during deletion:', error)
        });
      }
    });
  }

  // ────────────────────────────────────────────────
  //   Filtering & Pagination
  // ────────────────────────────────────────────────

  applyFilter() {
    this.currentPage = 0;
    this.loadBookings();
  }

  clearSearch() {
    this.searchForm.patchValue({ searchQuery: '', statusFilter: '' });
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadBookings();
  }

  refreshData() {
    this.closeForm();
    this.clearSearch();
    this.loadBookings();
  }

  closeForm() {
    this.isPatchingForm = true;

    this.bookingForm.reset({
      transpTripId: null,
      bookingNo: null,
      trailerDisplay: '',
      trailerId: null,
      driverDisplay: '',
      driverId: null,
      helperName: '',
      vehiclePortEnteringDateTime: null,
      totalNosOfVehicles: null,
      vehicleBlockForTrip: null,
      remark: ''
    });

    while (this.citiesFormArray.length > 0) this.citiesFormArray.removeAt(0);

    this.isPatchingForm = false;

    // Reset toggle state & validation flags
    this.vinEntryMode = null;
    this.selectedExcelFile = null;
    this.excelFileName = '';
    this.showVinValidationError = false;
    this.showExcelValidationError = false;

    this.bookingForm.enable();
    this.isViewMode = false;
    this.isEditMode = false;
    this.selectedTripId = null;
  }

  // ────────────────────────────────────────────────
  //   Badge Helpers
  // ────────────────────────────────────────────────

  getTripStatusText(status: number): string {
    switch (status) {
      case 1: return 'Registered';
      case 2: return 'InProgress';
      case 3: return 'Rejected';
      case 4: return 'Completed';
      default: return '-';
    }
  }

  getTripStatusClass(code: string): string {
    switch (code) {
      case 'REGISTERED':  return 'status-registered';
      case 'IN_PROGRESS': return 'status-inprogress';
      case 'REJECTED':    return 'status-rejected';
      case 'COMPLETED':   return 'status-completed';
      default:            return 'status-registered';
    }
  }
}