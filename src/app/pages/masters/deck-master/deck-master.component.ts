import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { DeckMasterService } from 'src/app/services/deck-master.service';
import { DeckDto } from 'src/app/interface/request/deckDto';
import { VesselsDto } from 'src/app/interface/request/vesselsDto';

@Component({
  selector: 'app-deck-master',
  templateUrl: './deck-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class DeckMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'deckNumber',
    'deckCapacity',
    'vessel',
    'isActive',
    'actions'
  ];

  dataSource = new MatTableDataSource<DeckDto>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  deckForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedDeckId: number | null = null;

  // Dropdown lists
  vesselList: any[] = [];

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private sharedUtils: SharedUtilsService,
    private deckService: DeckMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.loadDropdownData();
    this.loadData();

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

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  private initForms() {
    this.deckForm = this.fb.group({
      deckId: [null],
      deckNumber: ['', [Validators.required, Validators.pattern('^[0-9]+$')]],
      deckCapacity: ['', [Validators.required, Validators.pattern('^[0-9]+(\.[0-9]+)?$')]],
      vessel: ['', Validators.required],
      vesselId: [null, Validators.required],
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
    // Load Vessels
    this.deckService.getAllVessels().subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.vesselList = res.dataList || [];
        }
      },
      error: (error) => {
        console.error('Error loading vessels:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading vessels',
          text: error.message,
          allowOutsideClick: false,
        });
      }
    });
  }

  async openVesselPopup() {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Vessel',
      data: this.vesselList,
      displayFields: ['vesselName', 'imoNumber'],
      columnHeaders: {
        vesselName: 'Vessel Name',
        imoNumber: 'IMO Number',
      },
      valueField: 'vesselId',
      width: 800,
      allowOutsideClick: false,
    });

    if (selected) {
      this.deckForm.get('vessel').setValue(selected.vesselName + ' - ' + selected.imoNumber);
      this.deckForm.get('vesselId').setValue(selected.vesselId);
    }
  }

  clearVessel() {
    this.deckForm.get('vessel').reset();
    this.deckForm.get('vesselId').reset();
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

    this.deckService.searchDecks(request).subscribe({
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
        console.error('Error loading deck data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading deck data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

  saveDeck() {
  if (this.deckForm.invalid) {
    this.deckForm.markAllAsTouched();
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

  const formValue = this.deckForm.value;

  const deckData = new DeckDto();
  deckData.deckNumber   = Number(formValue.deckNumber);
  deckData.deckCapacity = Number(formValue.deckCapacity);
  deckData.vessel       = { vesselId: formValue.vesselId } as VesselsDto;

  if (this.isEditMode && this.selectedDeckId) {
    deckData.deckId   = this.selectedDeckId;
    deckData.isActive = formValue.isActive;

    this.deckService.updateDeck(deckData).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Deck updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update deck.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating deck', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.deckService.addDeck(deckData).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Deck added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add deck.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding deck', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}

  editForm(element: DeckDto) {
    this.isEditMode = true;
    this.selectedDeckId = element.deckId!;

    this.deckForm.patchValue({
      deckId: element.deckId,
      deckNumber: element.deckNumber,
      deckCapacity: element.deckCapacity,
      vessel: element.vessel ? (element.vessel.vesselName + ' - ' + element.vessel.imoNumber) : '',
      vesselId: element.vessel?.vesselId || null,
      isActive: element.isActive
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteDeck(element: DeckDto) {
    const deckId = element.deckId;

    if (!deckId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Deck ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Deck?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.deckService.deleteDeck(deckId).subscribe({
          next: (response: any) => {
            const totalItemsAfterDelete = this.totalRows - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.pageSize) - 1;

            if (this.currentPage > lastPageIndex && lastPageIndex >= 0) {
              this.currentPage = lastPageIndex;
            } else if (totalItemsAfterDelete <= 0) {
              this.currentPage = 0;
            }

            if (response.status === "OK") {
              Swal.fire({
                icon: 'success',
                title: 'Success',
                text: response.message || 'Deck deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete deck.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting deck',
              text: error.error?.message || error.message || 'An error occurred while deleting. Please try again.',
              position: 'top',
              allowOutsideClick: false
            });
          }
        });
      }
    });
  }

  applyFilter() {
    this.currentPage = 0;
    this.loadData();
  }

  clearSearch() {
    this.searchForm.patchValue({
      searchQuery: '',
      statusFilter: ''
    });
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
    this.deckForm.reset();
    this.isEditMode = false;
    this.selectedDeckId = null;
  }
}