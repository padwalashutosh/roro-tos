import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild, ViewEncapsulation } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import Swal from 'sweetalert2';
import { PdiInspectionService } from './pdi-inspection.service';

export const damageConditionalValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const isDamaged = control.get('isDamaged')?.value;
  const photos = control.get('damagePhotos')?.value;
  const remarks = control.get('damageRemarks')?.value;
  if (isDamaged === 'Yes') {
    if (!photos || photos.length === 0) return { damagePhotosRequired: true };
    if (!remarks || remarks.trim() === '') return { damageRemarksRequired: true };
  }
  return null;
};

@Component({
  selector: 'app-pdi-inspection',
  templateUrl: './pdi-inspection.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class PdiInspectionComponent implements OnInit {
  isEditMode = false;
  isViewMode = false;
  pdiForm: FormGroup;
  searchForm: FormGroup;
  currentTransactionStatus: string = '';

  isVinLookingUp = false;
  vinNotFound = false;

  vinList: any[] = [];

  yesNoOptions: any[] = [{ id: 1, name: 'Yes' }, { id: 2, name: 'No' }];

  tireConditionOptions: any[] = [
    { id: 1, name: 'Excellent' }, { id: 2, name: 'Good' }, { id: 3, name: 'Fair' },
    { id: 4, name: 'Worn Out' }, { id: 5, name: 'Needs Replacement' }
  ];

  glassConditionOptions: any[] = [
    { id: 1, name: 'Perfect' }, { id: 2, name: 'Minor Chips' },
    { id: 3, name: 'Cracked' }, { id: 4, name: 'Needs Replacement' }
  ];

  exteriorConditionOptions: any[] = [
    { id: 1, name: 'Excellent' }, { id: 2, name: 'Good' }, { id: 3, name: 'Minor Scratches' },
    { id: 4, name: 'Major Scratches' }, { id: 5, name: 'Dents' }, { id: 6, name: 'Needs Repair' }
  ];

  batteryConditionOptions: any[] = [
    { id: 1, name: 'Excellent' }, { id: 2, name: 'Good' },
    { id: 3, name: 'Weak' }, { id: 4, name: 'Needs Replacement' }
  ];

  fuelLevelOptions: any[] = [
    { id: 1, name: 'Full' }, { id: 2, name: '3/4' }, { id: 3, name: '1/2' },
    { id: 4, name: '1/4' }, { id: 5, name: 'Low' }, { id: 6, name: 'Empty' }
  ];

  interiorConditionOptions: any[] = [
    { id: 1, name: 'Excellent' }, { id: 2, name: 'Good' }, { id: 3, name: 'Fair' },
    { id: 4, name: 'Stained' }, { id: 5, name: 'Torn' }, { id: 6, name: 'Needs Cleaning' }
  ];

  displayedColumns: string[] = [
    'srno', 'vin', 'make', 'model', 'inspectionDate', 'inspectorName', 'isDamaged', 'status', 'actions',
  ];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataSource = new MatTableDataSource<any>();
  totalRows = 0;
  currentPage = 0;
  pageSize = 5;
  pageSizeOptions: number[] = [5, 10, 25, 100];

  private allRecords: any[] = [];
  private filteredRecords: any[] = [];
  private editingId: string | null = null;

  uploadedPhotos: File[] = [];
  photoPreviews: string[] = [];

  constructor(
    private fb: FormBuilder,
    private cdRef: ChangeDetectorRef,
    public datePipe: DatePipe,
    private sharedUtils: SharedUtilsService,
    private pdiInspectionService: PdiInspectionService
  ) { }

  ngOnInit() {
    this.initForms();
    this.loadPdiData();
    this.setupSearchListener();
    this.setupFormSubscriptions();
    this.loadVIN();
  }

  private initForms() {
    this.pdiForm = this.fb.group({
      vin: ['', [Validators.required, Validators.minLength(17), Validators.maxLength(17)]],
      make: [{ value: '', disabled: true }, Validators.required],
      model: [{ value: '', disabled: true }, Validators.required],
      variant: [{ value: '', disabled: true }],
      fuelType: [{ value: '', disabled: true }, Validators.required],
      transmission: [{ value: '', disabled: true }],
      color: [{ value: '', disabled: true }],
      inspectionDate: [new Date(), Validators.required],
      inspectorName: ['', Validators.required],
      exteriorCondition: [[], Validators.required],
      glassCondition: [[], Validators.required],
      tireCondition: [[], Validators.required],
      batteryCondition: [[], Validators.required],
      fuelLevel: [[], Validators.required],
      interiorCondition: [[], Validators.required],
      odometerReading: ['', [Validators.required, Validators.min(0)]],
      keyCount: ['', [Validators.required, Validators.min(1), Validators.max(10)]],
      documentsPresent: ['', Validators.required],
      isDamaged: ['No', Validators.required],
      damagePhotos: [[]],
      damageRemarks: [''],
      status: ['Pending'],
    }, { validators: damageConditionalValidator });

    this.searchForm = this.fb.group({ searchQuery: [''], statusFilter: [''] });
    this.vinNotFound = false;
    this.isVinLookingUp = false;
    this.toggleDamageFields(false);
  }

  private loadVIN() {
    this.pdiInspectionService.getActiveVin().subscribe(vin => {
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
      this.pdiForm.get('vin')?.setValue(selected.vinNumber);
    }
  }

  clearVinNo() {
    this.pdiForm.get('vin')?.setValue('');
  }

  private setupFormSubscriptions(): void {
    // ── VIN Firestore lookup ─────────────────────────────────────────────────
    this.pdiForm.get('vin')?.valueChanges
      .pipe(debounceTime(400))
      .subscribe((raw: string) => {
        const vin = (raw || '').trim().toUpperCase();
        if (vin.length === 17) {
          this.isVinLookingUp = true;
          this.vinNotFound = false;
          this.clearAutoPopulatedFields();

          this.pdiInspectionService.getVehicleByVin(vin).subscribe({
            next: (data: any) => {
              this.isVinLookingUp = false;
              console.log('PDI VIN lookup result:', data);
              if (data) {
                this.vinNotFound = false;
                this.populateFromVehicleMaster(data);
              } else {
                this.vinNotFound = true;
                this.clearAutoPopulatedFields();
              }
              this.cdRef.detectChanges();
            },
            error: (err: any) => {
              this.isVinLookingUp = false;
              this.vinNotFound = true;
              console.error('PDI VIN lookup error:', err);
              this.clearAutoPopulatedFields();
              this.cdRef.detectChanges();
            }
          });
        } else {
          this.isVinLookingUp = false;
          this.vinNotFound = false;
          this.clearAutoPopulatedFields();
        }
      });

    this.pdiForm.get('isDamaged')?.valueChanges.subscribe((value) => {
      this.toggleDamageFields(value === 'Yes');
    });
  }

  // DB fields: makeName, modelName, color, variantName, fuelTypeName, transmissionName
  private populateFromVehicleMaster(data: any): void {
    console.log('PDI populating fields:', data);
    const autoFields = ['make', 'model', 'variant', 'fuelType', 'transmission', 'color'];
    autoFields.forEach(f => this.pdiForm.get(f)?.enable());
    this.pdiForm.patchValue({
      make: data.makeName || '',
      model: data.modelName || '',
      variant: data.variantName || '',
      fuelType: data.fuelTypeName || '',
      transmission: data.transmissionName || '',
      color: data.color || '',
    });
    autoFields.forEach(f => this.pdiForm.get(f)?.disable());
    this.cdRef.detectChanges();
  }

  private clearAutoPopulatedFields(): void {
    const autoFields = ['make', 'model', 'variant', 'fuelType', 'transmission', 'color'];
    autoFields.forEach(f => this.pdiForm.get(f)?.enable());
    this.pdiForm.patchValue({ make: '', model: '', variant: '', fuelType: '', transmission: '', color: '' });
    autoFields.forEach(f => this.pdiForm.get(f)?.disable());
    this.cdRef.detectChanges();
  }

  private toggleDamageFields(enable: boolean): void {
    const damageFields = ['damagePhotos', 'damageRemarks'];
    if (enable) {
      damageFields.forEach(field => {
        this.pdiForm.get(field)?.enable();
        if (field === 'damageRemarks') this.pdiForm.get(field)?.setValidators([Validators.required]);
      });
    } else {
      damageFields.forEach(field => {
        this.pdiForm.get(field)?.disable();
        this.pdiForm.get(field)?.clearValidators();
        if (field !== 'damagePhotos') this.pdiForm.get(field)?.setValue('');
      });
      this.uploadedPhotos = [];
      this.photoPreviews = [];
    }
    damageFields.forEach(field => this.pdiForm.get(field)?.updateValueAndValidity());
  }

  get f() { return this.pdiForm.controls; }

  getDisplayValue(values: any[], maxDisplay: number = 1): string {
    if (!values || values.length === 0) return '';
    if (values.length <= maxDisplay) return values.join(', ');
    return `${values.slice(0, maxDisplay).join(', ')} ...+${values.length - maxDisplay}`;
  }

  loadPdiData() {
    this.pdiInspectionService.getPdiInspectionList().subscribe((data: any[]) => {
      this.allRecords = data.map(item => ({
        ...item,
        inspectionDate: item.inspectionDate?.toDate ? item.inspectionDate.toDate() : item.inspectionDate ? new Date(item.inspectionDate) : null,
        exteriorCondition: item.exteriorCondition || [],
        glassCondition: item.glassCondition || [],
        tireCondition: item.tireCondition || [],
        batteryCondition: item.batteryCondition || [],
        fuelLevel: item.fuelLevel || [],
        interiorCondition: item.interiorCondition || [],
        damagePhotos: item.damagePhotos || [],
      }));
      this.refreshTableFromMemory();
    });
  }

  async openDocumentsPresentPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Documents Present', data: this.yesNoOptions, displayFields: ['name'],
      columnHeaders: { name: 'Option' }, valueField: 'name', width: 600, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('documentsPresent').setValue(selected.name);
  }
  clearDocumentsPresent() { this.pdiForm.get('documentsPresent').reset(); }

  async openExteriorConditionPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Exterior Condition', data: this.exteriorConditionOptions, displayFields: ['name'],
      columnHeaders: { name: 'Condition' }, valueField: 'name', width: 700, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('exteriorCondition').setValue([selected.name]);
  }
  clearExteriorCondition() { this.pdiForm.get('exteriorCondition').setValue([]); }

  async openGlassConditionPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Glass Condition', data: this.glassConditionOptions, displayFields: ['name'],
      columnHeaders: { name: 'Condition' }, valueField: 'name', width: 700, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('glassCondition').setValue([selected.name]);
  }
  clearGlassCondition() { this.pdiForm.get('glassCondition').setValue([]); }

  async openTireConditionPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Tire Condition', data: this.tireConditionOptions, displayFields: ['name'],
      columnHeaders: { name: 'Condition' }, valueField: 'name', width: 700, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('tireCondition').setValue([selected.name]);
  }
  clearTireCondition() { this.pdiForm.get('tireCondition').setValue([]); }

  async openBatteryConditionPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Battery Condition', data: this.batteryConditionOptions, displayFields: ['name'],
      columnHeaders: { name: 'Condition' }, valueField: 'name', width: 700, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('batteryCondition').setValue([selected.name]);
  }
  clearBatteryCondition() { this.pdiForm.get('batteryCondition').setValue([]); }

  async openFuelLevelPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Fuel Level', data: this.fuelLevelOptions, displayFields: ['name'],
      columnHeaders: { name: 'Fuel Level' }, valueField: 'name', width: 700, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('fuelLevel').setValue([selected.name]);
  }
  clearFuelLevel() { this.pdiForm.get('fuelLevel').setValue([]); }

  async openInteriorConditionPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Interior Condition', data: this.interiorConditionOptions, displayFields: ['name'],
      columnHeaders: { name: 'Condition' }, valueField: 'name', width: 700, allowOutsideClick: false,
    });
    if (selected) this.pdiForm.get('interiorCondition').setValue([selected.name]);
  }
  clearInteriorCondition() { this.pdiForm.get('interiorCondition').setValue([]); }

  onFileSelected(event: any): void {
    const files: FileList = event.target.files;
    if (files && files.length > 0) {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) {
          Swal.fire({ icon: 'error', title: 'Invalid File', text: 'Please select only image files', position: 'top' });
          continue;
        }
        if (file.size > 5 * 1024 * 1024) {
          Swal.fire({ icon: 'error', title: 'File Too Large', text: 'File size should not exceed 5MB', position: 'top' });
          continue;
        }
        this.uploadedPhotos.push(file);
        const reader = new FileReader();
        reader.onload = (e: any) => { this.photoPreviews.push(e.target.result); };
        reader.readAsDataURL(file);
      }
      this.pdiForm.get('damagePhotos').setValue(this.uploadedPhotos);
    }
  }

  removePhoto(index: number): void {
    this.uploadedPhotos.splice(index, 1);
    this.photoPreviews.splice(index, 1);
    this.pdiForm.get('damagePhotos').setValue(this.uploadedPhotos);
  }

  savePdiInspection(): void {
    this.pdiForm.markAllAsTouched();
    const errors = this.pdiForm.errors;
    if (errors?.['damagePhotosRequired']) {
      Swal.fire({ icon: 'error', title: 'Photos Required', text: 'Photos are mandatory when damage is flagged', confirmButtonText: 'OK', position: 'top' });
      return;
    }
    if (errors?.['damageRemarksRequired']) {
      Swal.fire({ icon: 'error', title: 'Remarks Required', text: 'Remarks are mandatory when damage is flagged', confirmButtonText: 'OK', position: 'top' });
      return;
    }
    if (this.pdiForm.invalid) {
      Swal.fire({ icon: 'error', title: 'Error', text: 'Please fill all required fields correctly.', confirmButtonText: 'OK', position: 'top' });
      return;
    }

    const fv = this.pdiForm.getRawValue();
    const record = {
      vin: (fv.vin as string).toUpperCase(),
      make: fv.make,
      model: fv.model,
      variant: fv.variant || '',
      fuelType: fv.fuelType,
      transmission: fv.transmission || '',
      color: fv.color || '',
      inspectionDate: fv.inspectionDate,
      inspectorName: fv.inspectorName,
      exteriorCondition: fv.exteriorCondition || [],
      glassCondition: fv.glassCondition || [],
      tireCondition: fv.tireCondition || [],
      batteryCondition: fv.batteryCondition || [],
      fuelLevel: fv.fuelLevel || [],
      interiorCondition: fv.interiorCondition || [],
      odometerReading: fv.odometerReading,
      keyCount: fv.keyCount,
      documentsPresent: fv.documentsPresent,
      isDamaged: fv.isDamaged,
      damagePhotos: fv.damagePhotos ? fv.damagePhotos.map((f: File) => f.name) : [],
      damageRemarks: fv.damageRemarks || '',
      status: fv.isDamaged === 'Yes' ? 'On Hold' : 'Inspected',
    };

    if (this.editingId !== null) {
      this.pdiInspectionService.updatePdiInspection(this.editingId, record)
        .then(() => {
          Swal.fire({ position: 'top', icon: 'success', title: 'Updated', text: 'PDI Inspection updated successfully.', allowOutsideClick: false })
            .then((result) => { if (result.isConfirmed) this.closeForm(); });
        })
        .catch(err => { Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to update record.', position: 'top' }); console.error(err); });
    } else {
      this.pdiInspectionService.addPdiInspection(record)
        .then(() => {
          Swal.fire({ position: 'top', icon: 'success', title: 'Saved', text: 'PDI Inspection completed successfully.', allowOutsideClick: false })
            .then((result) => { if (result.isConfirmed) this.closeForm(); });
        })
        .catch(err => { Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to save record.', position: 'top' }); console.error(err); });
    }
  }

  editForm(element: any): void {
    this.isEditMode = true;
    this.editingId = element.id;
    this.currentTransactionStatus = element.status;
    this.vinNotFound = false;

    const autoFields = ['make', 'model', 'variant', 'fuelType', 'transmission', 'color'];
    autoFields.forEach(f => this.pdiForm.get(f)?.enable());

    this.pdiForm.patchValue({
      vin: element.vin,
      make: element.make,
      model: element.model,
      variant: element.variant || '',
      fuelType: element.fuelType,
      transmission: element.transmission || '',
      color: element.color || '',
      inspectionDate: element.inspectionDate,
      inspectorName: element.inspectorName,
      exteriorCondition: element.exteriorCondition || [],
      glassCondition: element.glassCondition || [],
      tireCondition: element.tireCondition || [],
      batteryCondition: element.batteryCondition || [],
      fuelLevel: element.fuelLevel || [],
      interiorCondition: element.interiorCondition || [],
      odometerReading: element.odometerReading,
      keyCount: element.keyCount,
      documentsPresent: element.documentsPresent,
      isDamaged: element.isDamaged,
      damagePhotos: [],
      damageRemarks: element.damageRemarks,
      status: element.status,
    });

    autoFields.forEach(f => this.pdiForm.get(f)?.disable());
    this.toggleDamageFields(element.isDamaged === 'Yes');
    this.uploadedPhotos = [];
    this.photoPreviews = [];
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteForm(element: any): void {
    Swal.fire({
      title: 'Are you sure?', text: `Delete PDI inspection for VIN: ${element.vin}?`, icon: 'warning',
      showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete it!', position: 'top', allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.pdiInspectionService.deletePdiInspection(element.id)
          .then(() => { Swal.fire({ position: 'top', icon: 'success', title: 'Deleted', text: 'PDI inspection record deleted successfully.', allowOutsideClick: false }); })
          .catch(err => { Swal.fire({ icon: 'error', title: 'Error', text: 'Failed to delete record.', position: 'top' }); console.error(err); });
      }
    });
  }

  closeForm(): void {
    this.editingId = null;
    this.isEditMode = false;
    this.isViewMode = false;
    this.currentTransactionStatus = '';
    this.uploadedPhotos = [];
    this.photoPreviews = [];
    this.vinNotFound = false;
    this.isVinLookingUp = false;

    this.pdiForm.reset();
    this.pdiForm.patchValue({
      inspectionDate: new Date(),
      isDamaged: 'No',
      exteriorCondition: [],
      glassCondition: [],
      tireCondition: [],
      batteryCondition: [],
      fuelLevel: [],
      interiorCondition: []
    });

    this.clearAutoPopulatedFields();
    this.toggleDamageFields(false);
    this.setupSearchListener();
    this.cdRef.detectChanges();
  }

  refreshData(): void { this.loadPdiData(); }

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

  getStatusText(status: string): string { return status || ''; }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Pending': return 'status-draft';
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