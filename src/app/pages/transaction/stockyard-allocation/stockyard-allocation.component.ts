import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, ElementRef, OnInit, Renderer2, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AuthService } from 'src/app/auth/auth.service';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { StockyardAllocationService } from 'src/app/services/stockyard-allocation.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-stockyard-allocation',
  templateUrl: './stockyard-allocation.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class StockyardAllocationComponent implements OnInit {
  isEditMode = false;
  stockyardAllocationForm: FormGroup;
  searchForm: FormGroup;
  currentDate = new Date();

  // Table properties
  displayedColumns: string[] = [
    'srno',
    'VoyageType',
    'portCallNo',
    'iMONO',
    'vesselName',
    'igm',
    'agentName',
    'cargoType',
    'cargoName',
    'plotCode',
    'plotName',
    'stockyardName',
    'status',
    'actions'
  ];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  dataSource = new MatTableDataSource<any>();
  totalRows = 0;
  currentPage = 0;
  pageSize = 5;
  pageSizeOptions: number[] = [5, 10, 25, 100];
  today: Date = new Date();
  portNumberList: any[] = [];
  berthList: any[] = [];
  agentNameList: any[] = [];
  packageNameList: any[] = [];
  stockYardsList: any[] = [];
  typesOfWarehouseList: any[] = [];
  voyageTypesList: any[] = [];
  cartingOrderList: any[] = [];
  showSaveButton: boolean = true;
  showFinalSubmitButton: boolean = true;
  isViewMode: boolean = false;
  currentTransactionStatus: any;

  constructor(private fb: FormBuilder,
    private authService: AuthService,
    private elementRef: ElementRef,
    private renderer: Renderer2,
    private stockyardAllocationService: StockyardAllocationService,
    public datePipe: DatePipe,
    private cdRef: ChangeDetectorRef,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService) { }

  ngOnInit() {
    this.initForms();
    this.loadStockyardAllocationTableData();
    this.setupSearchListener();
    this.loadPortNumber();
    this.loadStockYards();
    this.loadTypesOfWarehouse();
    this.loadVoyageTypes();
    this.loadCartingOrder();

    this.stockyardAllocationForm.get('voyageType')?.valueChanges.subscribe(status => {
      const cartingOrderControl = this.stockyardAllocationForm.get('cartingOrder');

      if (status === 'Export') {
        cartingOrderControl?.setValidators([Validators.required]);
      } else {
        cartingOrderControl?.clearValidators();
        cartingOrderControl?.reset();
        this.stockyardAllocationForm.get('cartingOrder_id')?.reset();
      }
      cartingOrderControl?.updateValueAndValidity();
    });
  }

  private initForms() {
    this.stockyardAllocationForm = this.fb.group({
      stockyardAllocationId: [null],
      portCallNo: ['', Validators.required],
      portCallNo_id: [null],
      voyageType: ['', Validators.required],
      voyageType_id: [null],
      igmVesselId: [null],
      iMONO: [{ value: '', disabled: true }],
      vesselName: [{ value: '', disabled: true }],
      cartingOrder: [''],
      cartingOrder_id: [null],
      igmNo: [''],
      agentName: ['', Validators.required],
      agentName_id: [null],
      packageName: ['', Validators.required],
      packageName_id: [null],
      packageWeight: [''],
      typeOfPackage: [''],
      noOfBags: [''],
      uom: [''],
      uom_id: [null],
      stockyardCode: ['', Validators.required],
      stockyardCode_id: [null],
      typeofWarehouse: ['', Validators.required],
      typeofWarehouse_id: [null],
      plotCode: [''],
      plotName: [''],
      totalArea: [''],
      height: [''],
      width: [''],
      capacity: [''],
      stockyardName: [''],
      cargoType: [''],
      cargoType_id: [null],
      cargoName: [''],
      cargoName_id: [null],
      remarks: [''],
    });

    this.searchForm = this.fb.group({
      searchQuery: [''],
      statusFilter: ['']
    });
  }

  get f() { return this.stockyardAllocationForm.controls; }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }
  loadPortNumber() {
    this.stockyardAllocationService.getAllPortNumber().subscribe((res) => {
      this.portNumberList = res.data;
      console.log(this.portNumberList);
    });
  }

  loadStockYards() {
    this.stockyardAllocationService.getAllStockyardCode().subscribe((res) => {
      this.stockYardsList = res.data;
      console.log(this.stockYardsList);
    });
  }

  loadTypesOfWarehouse() {
    this.stockyardAllocationService.getAllTypeofWarehouse().subscribe((res) => {
      this.typesOfWarehouseList = res.data.configurationDataSets;
      console.log(this.typesOfWarehouseList);
    });
  }

  loadVoyageTypes() {
    this.stockyardAllocationService.getAllVoyageType().subscribe((res) => {
      this.voyageTypesList = res.data.configurationDataSets;
      console.log(this.voyageTypesList);
    });
  }

  loadCartingOrder() {
    this.stockyardAllocationService.getAllCartingOrderNo().subscribe((res) => {
      this.cartingOrderList = res.data;
      console.log(this.cartingOrderList);
    });
  }

  setupSearchListener() {
    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.applyFilter();
      });

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => {
        this.applyFilter();
      });
  }

  async openVoyageTypePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Voyage Type',
      data: this.voyageTypesList,
      displayFields: ['name'],
      columnHeaders: {
        name: 'Voyage Type',
      },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('voyageType').setValue(selected.name);
      this.stockyardAllocationForm.get('voyageType_id').setValue(selected.configurationDataId);
      console.log('Selected voyageType_id:', selected.configurationDataId);
      console.log('Selected voyageType:', selected.name);
      console.log('voyageType Selected Name Set:', this.stockyardAllocationForm.get('voyageType').value);
      console.log('voyageType_id Selected Id Set:', this.stockyardAllocationForm.get('voyageType_id').value);

    }
  }

  clearVoyageType() {
    this.stockyardAllocationForm.get('voyageType').reset();
    this.stockyardAllocationForm.get('voyageType_id').reset();
  }

  async openPortCallPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Port Call No',
      data: this.portNumberList,
      displayFields: ['portCallNo', 'imoNo', 'vesselName'],
      columnHeaders: {
        portCallNo: 'Port Call No',
        imoNo: 'IMO NUmber',
        vesselName: 'Vessel Name',
      },
      valueField: 'voyageId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('portCallNo').setValue(selected.portCallNo);
      this.stockyardAllocationForm.get('portCallNo_id').setValue(selected.voyageId);
      console.log('Selected voaygeID:', selected.voyageId);
      console.log('Selected portCallNo:', selected.portCallNo);
      console.log('imonumber Selected Name Set:', this.stockyardAllocationForm.get('portCallNo').value);
      console.log('imonumber_id Selected Id Set:', this.stockyardAllocationForm.get('portCallNo_id').value);

      this.stockyardAllocationService.getCustomIgmDcmStowageData(selected.serviceTypeId, selected.voyageId).subscribe((res) => {
        if (res.status === 'OK') {
          this.stockyardAllocationForm.get('igmVesselId').setValue(res.data[0].igmVesselId);
          this.getByIgmVesselID(res.data[0].igmVesselId);
        } else {
          this.showError(res);
          this.stockyardAllocationForm.get('igmVesselId').reset();
        }
      });
      this.getCustomPlotDetails();
    }
  }

  getCustomPlotDetails() {
    const requestDto = {
      agentName: this.stockyardAllocationForm.get('agentName').value,
      cargoName: this.stockyardAllocationForm.get('cargoName').value,
      doNum: this.stockyardAllocationForm.get('portCallNo').value,
      vesselName: this.stockyardAllocationForm.get('vesselName').value,
      yardName: this.stockyardAllocationForm.get('stockyardName').value
    }
    this.stockyardAllocationService.getCustomPlotDetails(requestDto).subscribe({
      next: (data) => {
        if (data.status === 'OK') {
          this.stockyardAllocationForm.get('plotCode').setValue(data.data.plotCode);
          this.stockyardAllocationForm.get('plotName').setValue(data.data.plotName);
        } else {
          this.stockyardAllocationForm.get('plotCode').reset();
          this.stockyardAllocationForm.get('plotName').reset();
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: 'Error',
            text: data.message,
            allowOutsideClick: false,
          });
        }
      }
    });
  }



  // getByIgmVesselID(selected) {
  //   this.stockyardAllocationService.getIGMByVesselId(selected).subscribe((res) => {
  //     if (res.status === 'OK') {
  //       console.log(res.data, 'data1');
  //       this.stockyardAllocationForm.get('iMONO').setValue(res.data.imoNumber);
  //       this.stockyardAllocationForm.get('vesselName').setValue(res.data.vesselName);
  //       this.stockyardAllocationForm.get('igmNo').setValue(res.data.igmNo);

  //     } else {
  //       this.showError(res);
  //       this.f['iMONO'].reset();
  //       this.f['vesselName'].reset();
  //       this.f['igmNo'].reset();
  //       this.agentNameList = [];
  //       this.packageNameList = [];
  //     }
  //   });

  //   this.stockyardAllocationService.getIGMByVesselId(selected).subscribe((res) => {
  //     if (res.status === 'OK') {
  //       console.log(res.data, 'data1');
  //       this.agentNameList = res.data;

  //     } else {
  //       this.showError(res);
  //       this.f['iMONO'].reset();
  //       this.f['vesselName'].reset();
  //       this.f['igmNo'].reset();
  //       this.agentNameList = [];
  //       this.packageNameList = [];
  //     }
  //   });

  //   this.stockyardAllocationService.getIGMByVesselId(selected).subscribe((res) => {
  //     if (res.status === 'OK') {
  //       console.log(res.data, 'data1');
  //       this.packageNameList = res.data;
  //     } else {
  //       this.showError(res);
  //       this.f['iMONO'].reset();
  //       this.f['vesselName'].reset();
  //       this.f['igmNo'].reset();
  //       this.agentNameList = [];
  //       this.packageNameList = [];
  //     }
  //   });
  // }


  getByIgmVesselID(igmVesselId: number) {
    // Convert to string
    const igmVesselIdStr = igmVesselId.toString();

    this.stockyardAllocationService.getIGMByVesselId(igmVesselIdStr).subscribe((res) => {
      if (res.status === 'OK') {
        // Check if data array exists and has at least one item
        if (res.data && res.data.length > 0) {
          const vesselData = res.data[0]; // Get first item from array

          console.log('Vessel Data:', vesselData);

          // Set form values from the first item in array
          this.stockyardAllocationForm.get('iMONO').setValue(vesselData.imoNumber);
          this.stockyardAllocationForm.get('vesselName').setValue(vesselData.vesselName);
          this.stockyardAllocationForm.get('igmNo').setValue(vesselData.igmNo);

          console.log('IMO Number set:', vesselData.imoNumber);
          console.log('Vessel Name set:', vesselData.vesselName);
          console.log('IGM No set:', vesselData.igmNo);

          // Load agents with cargo info based on igmVesselId
          this.loadAgentsWithCargoInfo(igmVesselId);

          // Load packages based on igmVesselId
          this.loadPackagesWithInfo(igmVesselId);

        } else {
          console.warn('No vessel data found in response');
          this.showError('No vessel data found for the selected Port Call Number');
          this.clearVesselFields();
        }
      } else {
        this.showError(res.message);
        this.clearVesselFields();
      }
    });
  }

  clearVesselFields() {
    this.stockyardAllocationForm.get('iMONO').reset();
    this.stockyardAllocationForm.get('vesselName').reset();
    this.stockyardAllocationForm.get('igmNo').reset();
    this.agentNameList = [];
    this.packageNameList = [];
  }

  // Add this new method to load packages
  loadPackagesWithInfo(igmVesselId: number) {
    this.stockyardAllocationService.getPackageListByIgmVesselId(igmVesselId).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.packageNameList = res.data;
          console.log('Packages with info:', this.packageNameList);
        } else {
          this.showError(res.message);
          this.packageNameList = [];
        }
      },
      error: (error) => {
        console.error('Error loading packages:', error);
        this.packageNameList = [];
      }
    });
  }

  // Add this new method to load agents with cargo info
  loadAgentsWithCargoInfo(igmVesselId: number) {
    this.stockyardAllocationService.getAgentCargoByIgmVesselId(igmVesselId).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.agentNameList = res.data;
          console.log('Agents with cargo info:', this.agentNameList);
        } else {
          this.showError(res.message);
          this.agentNameList = [];
        }
      },
      error: (error) => {
        console.error('Error loading agents with cargo:', error);
        this.agentNameList = [];
      }
    });
  }

  private showError(message: string) {
    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Error',
      text: message,
      allowOutsideClick: false,
    });
  }

  clearPortCall() {
    this.stockyardAllocationForm.get('portCallNo').reset();
    this.stockyardAllocationForm.get('portCallNo_id').reset();
  }

  async openCartingOrderPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Carting Order No',
      data: this.cartingOrderList,
      displayFields: ['cartingOrderNo'],
      columnHeaders: {
        cartingOrderNo: 'Carting Order No',
      },
      valueField: 'id',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('cartingOrder').setValue(selected.cartingOrderNo);
      this.stockyardAllocationForm.get('cartingOrder_id').setValue(selected.id);
      console.log('Selected cartingOrder_id:', selected.id);
      console.log('Selected cartingOrder:', selected.cartingOrderNo);
      console.log('cartingOrder Selected Name Set:', this.stockyardAllocationForm.get('cartingOrder').value);
      console.log('cartingOrder_id Selected Id Set:', this.stockyardAllocationForm.get('cartingOrder_id').value);

    }
  }

  clearCartingOrder() {
    this.stockyardAllocationForm.get('cartingOrder').reset();
    this.stockyardAllocationForm.get('cartingOrder_id').reset();
  }

  async openAgentNamePopup() {
    // Make sure we have agents loaded
    if (!this.agentNameList || this.agentNameList.length === 0) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        title: 'No Agents Available',
        text: 'Please select a Port Call Number first to load agents',
        allowOutsideClick: false,
      });
      return;
    }

    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Agent Name',
      data: this.agentNameList,
      displayFields: ['agentName', 'cargoType', 'cargoName'],
      columnHeaders: {
        agentName: 'Agent Name',
        cargoType: 'Cargo Type',
        cargoName: 'Cargo Name',
      },
      valueField: 'agentId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('agentName').setValue(selected.agentName);
      this.stockyardAllocationForm.get('agentName_id').setValue(selected.agentId);
      this.stockyardAllocationForm.get('cargoType').setValue(selected.cargoType);
      this.stockyardAllocationForm.get('cargoType_id').setValue(selected.cargoTypeId);
      this.stockyardAllocationForm.get('cargoName').setValue(selected.cargoName);
      this.stockyardAllocationForm.get('cargoName_id').setValue(selected.cargoNameId);
      this.stockyardAllocationForm.get('uom').setValue(selected.uom);
      this.stockyardAllocationForm.get('uom_id').setValue(selected.uomId);

      console.log('Selected Agent:', selected.agentName);
      console.log('Selected Cargo Type:', selected.cargoType);
      console.log('Selected Cargo Name:', selected.cargoName);
    }
    this.getCustomPlotDetails();
  }
  clearAgentName() {
    this.stockyardAllocationForm.get('agentName').reset();
    this.stockyardAllocationForm.get('agentName_id').reset();
    this.stockyardAllocationForm.get('cargoType').reset();
    this.stockyardAllocationForm.get('cargoTypeId').reset();
    this.stockyardAllocationForm.get('uom_id').reset();
    this.stockyardAllocationForm.get('cargoNameId').reset();
    this.stockyardAllocationForm.get('cargoName').reset();
    this.stockyardAllocationForm.get('uom').reset();
  }

  async openPackageNamePopup() {
    // Make sure we have packages loaded
    if (!this.packageNameList || this.packageNameList.length === 0) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        title: 'No Packages Available',
        text: 'Please select a Port Call Number first to load packages',
        allowOutsideClick: false,
      });
      return;
    }

    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Package Name',
      data: this.packageNameList,
      displayFields: ['packageName', 'packageWeight', 'typeOfPackage'],
      columnHeaders: {
        packageName: 'Package Name',
        packageWeight: 'Package Weight',
        typeOfPackage: 'Type of Package',
      },
      valueField: 'packageId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('packageName').setValue(selected.packageName);
      this.stockyardAllocationForm.get('packageName_id').setValue(selected.packageId);
      this.stockyardAllocationForm.get('packageWeight').setValue(selected.packageWeight);
      this.stockyardAllocationForm.get('typeOfPackage').setValue(selected.typeOfPackage);

      console.log('Selected Package Name:', selected.packageName);
      console.log('Selected Package Weight:', selected.packageWeight);
      console.log('Selected Type of Package:', selected.typeOfPackage);
    }
  }

  clearPackageName(): void {
    this.stockyardAllocationForm.get('packageName').reset();
    this.stockyardAllocationForm.get('packageName_id').reset();
    this.stockyardAllocationForm.get('packageWeight').reset();
    this.stockyardAllocationForm.get('typeOfPackage').reset();
  }

  async openStockyardCodePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select StockyardCode',
      data: this.stockYardsList,
      displayFields: ['yardCode', 'yardName'],
      columnHeaders: {
        yardCode: 'Yard Code',
        yardName: 'Yard Name',
      },
      valueField: 'yardId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('stockyardCode').setValue(selected.yardCode);
      this.stockyardAllocationForm.get('stockyardCode_id').setValue(selected.yardId);
      this.stockyardAllocationForm.get('stockyardName').setValue(selected.yardName);
      console.log('Selected stockyardCode_id:', selected.yardId);
      console.log('Selected stockyardCode:', selected.yardCode);
      console.log('stockyardCode Selected Name Set:', this.stockyardAllocationForm.get('stockyardCode').value);
      console.log('stockyardCode_Id Selected Id Set:', this.stockyardAllocationForm.get('stockyardCode_id').value);

    }
    this.getCustomPlotDetails();
  }

  clearStockyardCode(): void {
    this.stockyardAllocationForm.get('stockyardCode').reset();
    this.stockyardAllocationForm.get('stockyardCode_id').reset();
    this.stockyardAllocationForm.get('stockyardName').reset();
  }

  async openTypeofWarehousePopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Type of Warehouse',
      data: this.typesOfWarehouseList,
      displayFields: ['name'],
      columnHeaders: {
        name: 'Type of Warehouse',
      },
      valueField: 'configurationDataId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.stockyardAllocationForm.get('typeofWarehouse').setValue(selected.name);
      this.stockyardAllocationForm.get('typeofWarehouse_id').setValue(selected.configurationDataId);
      console.log('Selected typeofWarehouse_id:', selected.configurationDataId);
      console.log('Selected typeofWarehouse:', selected.name);
      console.log('typeofWarehouse Selected Name Set:', this.stockyardAllocationForm.get('typeofWarehouse').value);
      console.log('typeofWarehouse_Id Selected Id Set:', this.stockyardAllocationForm.get('typeofWarehouse_id').value);

    }
  }

  clearTypeofWarehouse(): void {
    this.stockyardAllocationForm.get('typeofWarehouse').reset();
    this.stockyardAllocationForm.get('typeofWarehouse_id').reset();
  }

  onCommonData() {
  
  }

  saveStockyardAllocation(): void {
    // Mark all form controls as touched to show validation errors
    this.stockyardAllocationForm.markAllAsTouched();

    // Check if form is invalid - EXACT validation like reference code
    if (this.stockyardAllocationForm.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Please select all required fields',
        confirmButtonText: 'OK',
        position: 'top'
      });
      return;
    }
    this.onCommonData();
    // if (this.isEditMode) {
    //   this.stockyardAllocationService.updateStockyardDetails(this.stockYardAllocationDto).subscribe({
    //     next: (data) => {
    //       if (data.status === 'OK') {
    //         this.f['stockyardAllocationId'].setValue(data.data.stockyardAllocationId);
    //         this.currentTransactionStatus = data.data.transactionStatus;
    //         console.log(this.f['stockyardAllocationId'].value, 'stockyardAllocationId');
    //         Swal.fire({
    //           position: 'top',
    //           icon: 'success',
    //           title: 'Success',
    //           text: data.message,
    //           allowOutsideClick: false,
    //         }).then((result) => {
    //           if (result.isConfirmed) {
    //             this.loadStockyardAllocationTableData();
    //             this.showSaveButton = false;
    //           }
    //         });
    //       } else {
    //         Swal.fire({
    //           position: 'top',
    //           icon: 'error',
    //           title: 'Error',
    //           text: data.message,
    //           allowOutsideClick: false,
    //         });
    //       }
    //     },
    //     error: (error) => {
    //       console.error('Update error:', error);
    //       Swal.fire({
    //         position: 'top',
    //         icon: 'error',
    //         title: 'Error updating docking',
    //         text: error.message || 'An unexpected error occurred',
    //         allowOutsideClick: false,
    //       });
    //     }
    //   });
    // } else {
    //   this.stockyardAllocationService.addStockYardDetails(this.stockYardAllocationDto).subscribe({
    //     next: (data) => {
    //       if (data.status === 'CREATED') {
    //         this.f['stockyardAllocationId'].setValue(data.data.stockyardAllocationId);
    //         this.currentTransactionStatus = data.data.transactionStatus
    //         console.log(this.f['stockyardAllocationId'].value, 'stockyardAllocationId');

    //         Swal.fire({
    //           position: 'top',
    //           icon: 'success',
    //           title: 'Success',
    //           text: data.message,
    //           allowOutsideClick: false,
    //         }).then((result) => {
    //           if (result.isConfirmed) {
    //             this.loadStockyardAllocationTableData();
    //             this.showSaveButton = false;
    //           }
    //         });
    //       } else {
    //         Swal.fire({
    //           position: 'top',
    //           icon: 'error',
    //           title: 'Error',
    //           text: data.message,
    //           allowOutsideClick: false,
    //         });
    //       }
    //     },
    //     error: (error) => {
    //       console.error('Add error:', error);
    //       Swal.fire({
    //         position: 'top',
    //         icon: 'error',
    //         title: 'Error adding docking',
    //         text: error.message || 'An unexpected error occurred',
    //         allowOutsideClick: false,
    //       });
    //     }
    //   });
    // }
  }

  // finalSubmit() {
  //   if (this.stockyardAllocationForm.invalid) {
  //     this.stockyardAllocationForm.markAllAsTouched();
  //     console.log('Form is invalid:', this.stockyardAllocationForm.errors);
  //     return;
  //   }

  //   // Prepare Docking data
  //   this.onCommonData();
  //   this.stockYardAllocationDto.transactionStatus = 3;
  //   console.log(this.f['stockyardAllocationId'].value, 'stockyardAllocationId');
  //   this.stockYardAllocationDto.stockyardAllocationId = Number(this.f['stockyardAllocationId'].value);
  //   this.stockyardAllocationService.updateStockyardDetails(this.stockYardAllocationDto).subscribe({
  //     next: (data) => {
  //       if (data.status === 'OK') {
  //         Swal.fire({
  //           position: 'top',
  //           icon: 'success',
  //           title: 'Success',
  //           text: data.message,
  //           allowOutsideClick: false,
  //         }).then((result) => {
  //           if (result.isConfirmed) {
  //             this.closeForm();
  //             this.showSaveButton = true;
  //             this.loadStockyardAllocationTableData();
  //           }
  //         });
  //       } else {
  //         Swal.fire({
  //           position: 'top',
  //           icon: 'error',
  //           title: 'Error',
  //           text: data.message,
  //           allowOutsideClick: false,
  //         });
  //       }
  //     },
  //     error: (error) => {
  //       console.error('Update error:', error);
  //       Swal.fire({
  //         position: 'top',
  //         icon: 'error',
  //         title: 'Error updating docking',
  //         text: error.message || 'An unexpected error occurred',
  //         allowOutsideClick: false,
  //       });
  //     }
  //   });

  // }

  finalSubmit() {
    // Mark all form controls as touched
    this.stockyardAllocationForm.markAllAsTouched();

    // Check if form is invalid - SIMPLE validation message
    if (this.stockyardAllocationForm.invalid) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Please select all required fields',
        confirmButtonText: 'OK',
        position: 'top'
      });
      return;
    }

    // Check if ID exists
    if (!this.f['stockyardAllocationId'].value) {
      Swal.fire({
        position: 'top',
        icon: 'error',
        title: 'Error',
        text: 'Stockyard Allocation ID is missing. Please save as draft first.',
        allowOutsideClick: false,
      });
      return;
    }

    this.onCommonData();
  
  
  }

  refreshData() {
    this.loadStockyardAllocationTableData();
    this.setupSearchListener();
    this.loadPortNumber();
    this.loadStockYards();
    this.loadTypesOfWarehouse();
    this.loadVoyageTypes();
    this.loadCartingOrder();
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

  editForm(element: any): void {
    console.log('Edit element:', element);

    this.isEditMode = true;
    this.showSaveButton = true;
    this.stockyardAllocationForm.enable();
    this.currentTransactionStatus = 2;
    this.getByIgmVesselID(element.igmVessel.igmVesselId);
    if (element) {
      this.stockyardAllocationForm.patchValue({
        stockyardAllocationId: element.stockyardAllocationId || null,
        portCallNo: element.igmVessel.voyage.docNo || '',
        portCallNo_id: element.igmVessel.voyage.voyageId || '',
        voyageType: element.voyageType?.name || null,
        voyageType_id: element.voyageType?.configurationDataId || '',
        iMONO: element.igmVessel?.voyage?.vessel?.imoNumber || '',
        vesselName: element.igmVessel?.voyage?.vessel?.vesselName || '',
        cartingOrder: element.cartingOrder?.cartingOrderNo || '',
        cartingOrder_id: element.cartingOrder?.id || '',
        igmNo: element.igmVessel?.igmNo || '',
        igmVesselId: element.igmVessel?.igmVesselId || '',
        agentName: element.agent?.agentName || '',
        agentName_id: element.agent?.agentId || '',
        cargoType: element.materialTypes?.name || '',
        cargoType_id: element.materialTypes?.configurationDataId || '',
        cargoName_id: element.material?.materialId || '',
        cargoName: element.material?.materialName || '',
        uom: element.unitOfWeight?.name || '',
        uom_id: element.unitOfWeight?.configurationDataId || '',
        noOfBags: element.noOfBags || '',
        packageName: element.packageMaster?.packageName || '',
        packageName_id: element.packageMaster?.packageId || '',
        packageWeight: element.packageMaster?.packageCapacity || null,
        typeOfPackage: element.packageMaster?.packageType?.name || '',
        stockyardCode: element.stockyard?.yardCode || '',
        stockyardCode_id: element.stockyard?.yardId || '',
        stockyardName: element.stockyard?.yardName || '',
        typeofWarehouse: element.typeOfWarehouse?.name || '',
        typeofWarehouse_id: element.typeOfWarehouse?.configurationDataId || '',
        plotCode: element.plotCode || '',
        plotName: element.plotName || '',
        totalArea: element.totalArea || '',
        height: element.height || null,
        width: element.width || '',
        capacity: element.capacity || '',
        remarks: element.remarks || '',
      });
    }

    // Scroll to top
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  viewForm(element) {
    console.log('Edit element:', element);

    this.isEditMode = true;
    this.showSaveButton = true;
    this.currentTransactionStatus = 2;
    if (element.transactionStatus !== 3) {
      this.stockyardAllocationForm.enable();
      this.isViewMode = false;
      this.isEditMode = true;
    } else {
      this.stockyardAllocationForm.disable();
      this.isViewMode = true;
      this.isEditMode = false;
    }
    this.getByIgmVesselID(element.igmVessel.igmVesselId);
    this.stockyardAllocationForm.patchValue({
      stockyardAllocationId: element.stockyardAllocationId || null,
      portCallNo: element.igmVessel.voyage.docNo || '',
      portCallNo_id: element.igmVessel.voyage.voyageId || '',
      voyageType: element.voyageType?.name || null,
      voyageType_id: element.voyageType?.configurationDataId || '',
      iMONO: element.igmVessel?.voyage?.vessel?.imoNumber || '',
      vesselName: element.igmVessel?.voyage?.vessel?.vesselName || '',
      cartingOrder: element.cartingOrder?.cartingOrderNo || '',
      cartingOrder_id: element.cartingOrder?.id || '',
      igmNo: element.igmVessel?.igmNo || '',
      igmVesselId: element.igmVessel?.igmVesselId || '',
      agentName: element.agent?.agentName || '',
      agentName_id: element.agent?.agentId || '',
      cargoType: element.materialTypes?.name || '',
      cargoType_id: element.materialTypes?.configurationDataId || '',
      cargoName_id: element.material?.materialId || '',
      cargoName: element.material?.materialName || '',
      uom: element.unitOfWeight?.name || '',
      uom_id: element.unitOfWeight?.configurationDataId || '',
      noOfBags: element.noOfBags || '',
      packageName: element.packageMaster?.packageName || '',
      packageName_id: element.packageMaster?.packageId || '',
      packageWeight: element.packageMaster?.packageCapacity || null,
      typeOfPackage: element.packageMaster?.packageType?.name || '',
      stockyardCode: element.stockyard?.yardCode || '',
      stockyardCode_id: element.stockyard?.yardId || '',
      stockyardName: element.stockyard?.yardName || '',
      typeofWarehouse: element.typeOfWarehouse?.name || '',
      typeofWarehouse_id: element.typeOfWarehouse?.configurationDataId || '',
      plotCode: element.plotCode || '',
      plotName: element.plotName || '',
      totalArea: element.totalArea || '',
      height: element.height || null,
      width: element.width || '',
      capacity: element.capacity || '',
      remarks: element.remarks || '',
    });
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }

  closeForm(): void {
    this.stockyardAllocationForm.reset();
    this.isEditMode = false;
    this.isViewMode = false;
    this.initForms();
    this.loadStockyardAllocationTableData();
    this.setupSearchListener();
    this.loadPortNumber();
    this.loadStockYards();
    this.loadTypesOfWarehouse();
    this.loadVoyageTypes();
    this.loadCartingOrder();
  }

  private getValidValue(value: any): any {
    return (value !== undefined && value !== null && value !== '') ? value : undefined;
  }

  loadStockyardAllocationTableData(): void {
    const dockingDetailsSearchFilterDto: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    dockingDetailsSearchFilterDto.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());
    dockingDetailsSearchFilterDto.status = this.getValidValue(this.searchForm.get('statusFilter')?.value);

    this.stockyardAllocationService.getStockyardDataByPagination(dockingDetailsSearchFilterDto).subscribe({
      next: (response) => {
        this.dataSource = new MatTableDataSource();
        if (response.status === "OK") {
          this.dataSource = new MatTableDataSource(response.data.content);
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.data.totalElements;
          });
        } else {
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
        }
      },
      error: (error) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading docking Details data:',
          text: error.message,
          allowOutsideClick: false,
        });
      },
    });
  }

  applyFilter() {
    this.currentPage = 0;
    this.loadStockyardAllocationTableData();
  }

  clearSearch() {
    this.searchForm.get('searchQuery')?.setValue('');
    this.searchForm.get('statusFilter')?.setValue('');
    this.applyFilter();
  }

  pageChanged(event: any) {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.loadStockyardAllocationTableData();
  }

}
