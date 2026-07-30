import { DatePipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  ViewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import Swal from 'sweetalert2';
import { VehicleReceivingService } from './vehicle-receiving.service';

// ─── Validator: VIN must be exactly 17 alphanumeric characters ───────────────
export const vinFormatValidator: ValidatorFn = (
  control: AbstractControl
): ValidationErrors | null => {
  const value = control.value as string;
  if (!value) return null;
  const vinRegex = /^[A-HJ-NPR-Z0-9]{17}$/i;
  return vinRegex.test(value) ? null : { vinFormat: true };
};

@Component({
  selector: 'app-vehicle-receiving',
  templateUrl: './vehicle-receiving.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class VehicleReceivingComponent implements OnInit {
  isEditMode = false;
  isViewMode = false;
  vehicleReceivingForm: FormGroup;
  searchForm: FormGroup;
  currentTransactionStatus: string = '';

  // ── VIN Lookup State ───────────────────────────────────────────────────────
  isVinLookingUp = false;
  vinNotFound = false;

  // ── OEM Master Data ────────────────────────────────────────────────────────
  makeOptions: any[] = [
    { id: 1, name: 'Maruti Suzuki' }, { id: 2, name: 'Hyundai' }, { id: 3, name: 'Tata Motors' },
    { id: 4, name: 'Mahindra' }, { id: 5, name: 'Honda' }, { id: 6, name: 'Toyota' },
    { id: 7, name: 'Kia' }, { id: 8, name: 'Ford' }, { id: 9, name: 'Volkswagen' }, { id: 10, name: 'MG' }
  ];

  modelsByMake: Record<string, any[]> = {
    'Maruti Suzuki': [
      { id: 101, name: 'Swift' }, { id: 102, name: 'Baleno' }, { id: 103, name: 'Dzire' },
      { id: 104, name: 'Brezza' }, { id: 105, name: 'Ertiga' }, { id: 106, name: 'WagonR' }, { id: 107, name: 'Alto' }
    ],
    'Hyundai': [
      { id: 201, name: 'i20' }, { id: 202, name: 'Creta' }, { id: 203, name: 'Venue' },
      { id: 204, name: 'Alcazar' }, { id: 205, name: 'Verna' }, { id: 206, name: 'Tucson' }
    ],
    'Tata Motors': [
      { id: 301, name: 'Nexon' }, { id: 302, name: 'Harrier' }, { id: 303, name: 'Safari' },
      { id: 304, name: 'Punch' }, { id: 305, name: 'Tiago' }, { id: 306, name: 'Altroz' }, { id: 307, name: 'BE 6e' }
    ],
    'Mahindra': [
      { id: 401, name: 'XUV700' }, { id: 402, name: 'XUV300' }, { id: 403, name: 'Thar' },
      { id: 404, name: 'Scorpio-N' }, { id: 405, name: 'Bolero' }, { id: 406, name: 'BE 6e' }
    ],
    'Honda': [{ id: 501, name: 'City' }, { id: 502, name: 'Amaze' }, { id: 503, name: 'Elevate' }, { id: 504, name: 'WR-V' }],
    'Toyota': [{ id: 601, name: 'Innova Crysta' }, { id: 602, name: 'Fortuner' }, { id: 603, name: 'Urban Cruiser' }, { id: 604, name: 'Glanza' }, { id: 605, name: 'Hyryder' }],
    'Kia': [{ id: 701, name: 'Seltos' }, { id: 702, name: 'Sonet' }, { id: 703, name: 'Carnival' }, { id: 704, name: 'EV6' }],
    'Ford': [{ id: 801, name: 'EcoSport' }, { id: 802, name: 'Endeavour' }, { id: 803, name: 'Freestyle' }],
    'Volkswagen': [{ id: 901, name: 'Polo' }, { id: 902, name: 'Vento' }, { id: 903, name: 'Taigun' }, { id: 904, name: 'Virtus' }],
    'MG': [{ id: 1001, name: 'Hector' }, { id: 1002, name: 'Astor' }, { id: 1003, name: 'ZS EV' }, { id: 1004, name: 'Comet EV' }],
  };

  availableModels: any[] = [];
  vinList: any[] = [];

  colorOptions: any[] = [
    { id: 1, name: 'White' }, { id: 2, name: 'Silver' }, { id: 3, name: 'Grey' }, { id: 4, name: 'Black' },
    { id: 5, name: 'Red' }, { id: 6, name: 'Blue' }, { id: 7, name: 'Brown' }, { id: 8, name: 'Beige' },
    { id: 9, name: 'Golden' }, { id: 10, name: 'Orange' }, { id: 11, name: 'Green' }, { id: 12, name: 'Yellow' },
  ];

  fuelTypeOptions: any[] = [
    { id: 1, name: 'Petrol' }, { id: 2, name: 'Diesel' }, { id: 3, name: 'CNG' },
    { id: 4, name: 'Electric' }, { id: 5, name: 'Hybrid' }
  ];

  transmissionOptions: any[] = [
    { id: 1, name: 'Manual' }, { id: 2, name: 'Automatic' }, { id: 3, name: 'AMT' },
    { id: 4, name: 'DCT' }, { id: 5, name: 'CVT' }
  ];

  variantOptions: any[] = [
    { id: 1, name: 'Base' }, { id: 2, name: 'Mid' }, { id: 3, name: 'Top' },
    { id: 4, name: 'Limited Edition' }, { id: 5, name: 'Anniversary Edition' }
  ];

  // ── Table ──────────────────────────────────────────────────────────────────
  displayedColumns: string[] = [
    'srno', 'vin', 'make', 'model', 'color', 'trailerRef', 'fuelType', 'receivedDate', 'status', 'actions',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataSource = new MatTableDataSource<any>();
  totalRows = 0;
  currentPage = 0;
  pageSize = 5;
  pageSizeOptions: number[] = [5, 10, 25, 100];

  // ── In-memory store for filtering/pagination ───────────────────────────────
  private allRecords: any[] = [];
  private filteredRecords: any[] = [];
  private editingId: string | null = null;
  trailerList: any[];

  constructor(
    private fb: FormBuilder,
    private cdRef: ChangeDetectorRef,
    public datePipe: DatePipe,
    private sharedUtils: SharedUtilsService,
    private vehicleReceivingService: VehicleReceivingService
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadVIN();
    this.loadVehicleData();
    this.setupSearchListener();
    this.setupFormSubscriptions();
    this.loadActiveTrailers();
  }

  private loadActiveTrailers() {
    this.vehicleReceivingService.getActiveTrailers().subscribe(trailers => {
      this.trailerList = trailers;
      this.trailerList.sort((a, b) => a.trailerNumber.localeCompare(b.trailerNumber));
    });
  }

  private initForms() {
    this.vehicleReceivingForm = this.fb.group({
      vin: ['', [Validators.required, Validators.minLength(17), Validators.maxLength(17), vinFormatValidator]],
      make: [{ value: '', disabled: true }, Validators.required],
      model: [{ value: '', disabled: true }, Validators.required],
      color: [{ value: '', disabled: true }],
      variant: [{ value: '', disabled: true }],
      fuelType: [{ value: '', disabled: true }, Validators.required],
      transmission: [{ value: '', disabled: true }],
      //yearOfManufacture: [{ value: '', disabled: true }, [Validators.required, Validators.min(2000), Validators.max(new Date().getFullYear() + 1)]],
      trailerRef: ['', Validators.required],
      engineNo: ['', Validators.required],
      chassisNo: ['', Validators.required],
      receivedDate: [new Date(), Validators.required],
      inspectorName: ['', Validators.required],
      remarks: [''],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: [''],
    });

    this.availableModels = [];
    this.vinNotFound = false;
  }

  private loadVIN() {
    this.vehicleReceivingService.getActiveVin().subscribe(vin => {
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
      this.vehicleReceivingForm.get('vin')?.setValue(selected.vinNumber);
    }
  }

  clearVinNo() {
    this.vehicleReceivingForm.get('vin')?.setValue('');
  }

  private setupFormSubscriptions(): void {
    this.vehicleReceivingForm
      .get('vin')
      ?.valueChanges
      .pipe(debounceTime(400))
      .subscribe((raw: string) => {
        const vin = (raw || '').trim().toUpperCase();
        if (vin.length >= 5) {
          // ── Firestore lookup ─────────────────────────────────────────────
          this.isVinLookingUp = true;
          this.vinNotFound = false;
          this.vehicleReceivingService.getVehicleByVin(vin).subscribe({
            next: (data) => {
              this.isVinLookingUp = false;
              if (data) {
                this.populateFromVehicleMaster(data);
                this.vinNotFound = false;
              } else {
                this.clearAutoPopulatedFields();
                // Only show "not found" hint when VIN length looks complete (≥10 chars)
                this.vinNotFound = vin.length >= 10;
              }
              this.cdRef.detectChanges();
            },
            error: () => {
              this.isVinLookingUp = false;
              this.clearAutoPopulatedFields();
              this.cdRef.detectChanges();
            }
          });
        } else {
          this.clearAutoPopulatedFields();
          this.vinNotFound = false;
        }
      });
  }

  // ── Map vehicleMaster document fields → form ───────────────────────────────
  private populateFromVehicleMaster(data: any): void {
    const autoFields = ['make', 'model', 'color', 'variant', 'fuelType', 'transmission', 'yearOfManufacture'];
    autoFields.forEach(f => this.vehicleReceivingForm.get(f)?.enable());

    this.vehicleReceivingForm.patchValue({
      make: data.makeName || '',
      model: data.modelName || '',
      color: data.color || '',         // use colorName if stored, else blank
      variant: data.variantName || '',
      fuelType: data.fuelTypeName || '',
      transmission: data.transmissionName || '',
      yearOfManufacture: data.yearOfManufacture || '',
    });

    // Populate model dropdown based on make
    this.availableModels = this.modelsByMake[data.makeName]
      ? [...this.modelsByMake[data.makeName]]
      : [];

    autoFields.forEach(f => this.vehicleReceivingForm.get(f)?.disable());
  }

  private clearAutoPopulatedFields(): void {
    const autoFields = ['make', 'model', 'color', 'variant', 'fuelType', 'transmission', 'yearOfManufacture'];
    autoFields.forEach(f => this.vehicleReceivingForm.get(f)?.enable());
    this.vehicleReceivingForm.patchValue({
      make: '', model: '', color: '', variant: '', fuelType: '', transmission: '', yearOfManufacture: ''
    });
    autoFields.forEach(f => this.vehicleReceivingForm.get(f)?.disable());
    this.availableModels = [];
    this.cdRef.detectChanges();
  }

  get f() { return this.vehicleReceivingForm.controls; }

  // ── Firebase Load ──────────────────────────────────────────────────────────
  loadVehicleData() {
    this.vehicleReceivingService.getVehicleList().subscribe((data: any[]) => {
      this.allRecords = data.map(item => ({
        ...item,
        receivedDate: item.receivedDate?.toDate
          ? item.receivedDate.toDate()
          : item.receivedDate ? new Date(item.receivedDate) : null,
      }));
      this.refreshTableFromMemory();
    });
  }

  // ── Searchable Dropdown ────────────────────────────────────────────────────
  async openTrailerRefPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Trailer Reference',
      data: this.trailerList,
      displayFields: ['trailerNumber'],
      columnHeaders: { trailerNumber: 'Trailer Reference' },
      valueField: 'trailerNumber',
      width: 700,
      allowOutsideClick: false,
    });
    if (selected) this.vehicleReceivingForm.get('trailerRef').setValue(selected.trailerNumber);
  }

  clearTrailerRef() { this.vehicleReceivingForm.get('trailerRef').reset(); }

  // ── CRUD ───────────────────────────────────────────────────────────────────
  saveVehicleReceiving(): void {
    this.vehicleReceivingForm.markAllAsTouched();

    const fv = this.vehicleReceivingForm.getRawValue();

    if (this.vehicleReceivingForm.invalid) {
      Swal.fire({
        icon: 'error', title: 'Error',
        text: 'Please fill all required fields correctly.',
        confirmButtonText: 'OK', position: 'top',
      });
      return;
    }

    const record = {
      vin: (fv.vin as string).toUpperCase(),
      make: fv.make,
      model: fv.model,
      color: fv.color || '',
      trailerRef: fv.trailerRef,
      variant: fv.variant || '',
      fuelType: fv.fuelType,
      transmission: fv.transmission || '',
      engineNo: fv.engineNo,
      chassisNo: fv.chassisNo,
      yearOfManufacture: Number(fv.yearOfManufacture),
      receivedDate: fv.receivedDate,
      inspectorName: fv.inspectorName,
      remarks: fv.remarks || '',
      status: this.editingId !== null ? this.currentTransactionStatus : 'Received',
    };

    if (this.editingId !== null) {
      this.vehicleReceivingService.updateVehicle(this.editingId, record)
        .then(() => {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Updated',
            text: `Vehicle (VIN: ${record.vin}) updated successfully.`,
            allowOutsideClick: false,
          }).then((result) => { if (result.isConfirmed) this.closeForm(); });
        })
        .catch(err => {
          Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update record.', position: 'top' });
          console.error(err);
        });
    } else {
      this.vehicleReceivingService.addVehicle(record)
        .then(() => {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Saved',
            text: `Vehicle (VIN: ${record.vin}) registered successfully.`,
            allowOutsideClick: false,
          }).then((result) => { if (result.isConfirmed) this.closeForm(); });
        })
        .catch(err => {
          Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save record.', position: 'top' });
          console.error(err);
        });
    }
  }

  editForm(element: any): void {
    this.isEditMode = true;
    this.editingId = element.id;
    this.currentTransactionStatus = element.status;

    const autoFields = ['make', 'model', 'color', 'variant', 'fuelType', 'transmission', 'yearOfManufacture'];
    autoFields.forEach(f => this.vehicleReceivingForm.get(f)?.enable());

    this.vehicleReceivingForm.patchValue({
      vin: element.vin || '',
      make: element.make || '',
      model: element.model || '',
      color: element.color || '',
      trailerRef: element.trailerRef || '',
      variant: element.variant || '',
      fuelType: element.fuelType || '',
      transmission: element.transmission || '',
      engineNo: element.engineNo || '',
      chassisNo: element.chassisNo || '',
      yearOfManufacture: element.yearOfManufacture || '',
      receivedDate: element.receivedDate || new Date(),
      inspectorName: element.inspectorName || '',
      remarks: element.remarks || '',
    });

    autoFields.forEach(f => this.vehicleReceivingForm.get(f)?.disable());
    this.availableModels = this.modelsByMake[element.make] ? [...this.modelsByMake[element.make]] : [];
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteForm(element: any): void {
    Swal.fire({
      title: 'Are you sure?', text: `Delete VIN: ${element.vin}?`, icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!', position: 'top', allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.vehicleReceivingService.deleteVehicle(element.id)
          .then(() => {
            Swal.fire({
              position: 'top', icon: 'success', title: 'Deleted',
              text: 'Vehicle record deleted successfully.', allowOutsideClick: false,
            });
          })
          .catch(err => {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete record.', position: 'top' });
            console.error(err);
          });
      }
    });
  }

  closeForm(): void {
    this.editingId = null;
    this.isEditMode = false;
    this.isViewMode = false;
    this.currentTransactionStatus = '';
    this.availableModels = [];
    this.vinNotFound = false;
    this.initForms();
    this.setupFormSubscriptions();
    this.setupSearchListener();
    this.cdRef.detectChanges();
  }

  refreshData(): void { this.loadVehicleData(); }

  // ── Search / Filter / Pagination ───────────────────────────────────────────
  setupSearchListener() {
    this.searchForm.get('searchQuery')?.valueChanges.pipe(debounceTime(400), distinctUntilChanged()).subscribe(() => this.applyFilter());
    this.searchForm.get('statusFilter')?.valueChanges.pipe(distinctUntilChanged()).subscribe(() => this.applyFilter());
  }

  applyFilter() { this.currentPage = 0; this.refreshTableFromMemory(); }

  clearSearch() {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchForm.get('statusFilter')?.setValue('');
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.refreshTableFromMemory();
  }

  private refreshTableFromMemory(): void {
    const query = (this.searchForm?.get('searchQuery')?.value || '').toLowerCase();
    const statusFilter = this.searchForm?.get('statusFilter')?.value || '';

    this.filteredRecords = this.allRecords.filter((r) => {
      const matchesQuery =
        !query ||
        r.vin?.toLowerCase().includes(query) ||
        r.make?.toLowerCase().includes(query) ||
        r.model?.toLowerCase().includes(query) ||
        r.inspectorName?.toLowerCase().includes(query);
      const matchesStatus = !statusFilter || r.status === statusFilter;
      return matchesQuery && matchesStatus;
    });

    this.totalRows = this.filteredRecords.length;
    const start = this.currentPage * this.pageSize;
    this.dataSource = new MatTableDataSource(this.filteredRecords.slice(start, start + this.pageSize));

    setTimeout(() => {
      if (this.paginator) { this.paginator.pageIndex = this.currentPage; this.paginator.length = this.totalRows; }
    });
  }

  // ── Status Helpers ─────────────────────────────────────────────────────────
  getStatusText(status: string): string { return status || ''; }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Received': return 'status-draft';
      case 'Inspected': return 'status-submitted';
      case 'On Hold': return 'status-amended';
      default: return '';
    }
  }

  getAlign(value: any): string {
    if (value === null || value === undefined || value === '') return 'text-center';
    if (!isNaN(Number(value))) return 'text-right';
    return 'text-left';
  }
}