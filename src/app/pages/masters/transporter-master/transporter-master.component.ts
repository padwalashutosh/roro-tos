import { Component, OnInit, ViewChild, ViewEncapsulation, AfterViewInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { TransporterMasterService } from './transporter-master.service';
import { TransporterDto } from 'src/app/interface/request/transporterDto';

const mobilePattern = /^[6-9]\d{9}$/;

@Component({
  selector: 'app-transporter-master',
  templateUrl: './transporter-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class TransporterMasterComponent implements OnInit, AfterViewInit {

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'srno',
    'transporterCode',
    'companyName',
    'contactPersonName',
    'mobileNumber',
    'blacklistFlag',
    'status',
    'actions'
  ];

  dataSource = new MatTableDataSource<any>([]);
  totalRows = 0;
  pageSize = 10;
  currentPage = 0;
  pageSizeOptions = [5, 10, 20, 50, 100, 200, 300, 400, 500];

  transporterForm!: FormGroup;
  searchForm!: FormGroup;

  isEditMode = false;
  selectedTransporterId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private alignService: SmartAlignService,
    private transporterService: TransporterMasterService
  ) { }

  ngOnInit(): void {
    this.initForms();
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
    this.transporterForm = this.fb.group({
      transporterId: [null],
      transporterCode: ['', [Validators.required]],
      companyName: ['', [Validators.required]],
      contactPersonName: ['', [Validators.required]],
      mobileNumber: ['', [
        Validators.required,
        Validators.pattern(mobilePattern),
        Validators.maxLength(10)
      ]],
      emailId: ['', [Validators.required, Validators.email]],
      address: ['', [Validators.required]],
      blacklistFlag: [false],
      status: [true]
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

  loadData() {
    const request: any = {
      page: this.currentPage,
      size: this.pageSize
    };

    request.query = this.getValidValue(this.searchForm.get('searchQuery')?.value?.trim());
    
    const statusValue = this.searchForm.get('statusFilter')?.value;
    if (statusValue !== '') {
      request.status = statusValue === 'true' ? true : 
                      statusValue === 'false' ? false : null;
    }

    this.transporterService.getAllPaginationTransporterTableData(request).subscribe({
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
        console.error('Error loading transporter data:', error);
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error loading transporter data',
          text: error.error?.message || error.message || 'Failed to load data',
          allowOutsideClick: false,
        });
      }
    });
  }

 saveTransporter(): void {
  if (this.transporterForm.invalid) {
    this.transporterForm.markAllAsTouched();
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

  const formValue = this.transporterForm.value;

  const transporterData = new TransporterDto();
  transporterData.transporterCode   = formValue.transporterCode;
  transporterData.companyName       = formValue.companyName;
  transporterData.contactPersonName = formValue.contactPersonName;
  transporterData.mobileNumber      = formValue.mobileNumber;
  transporterData.emailId           = formValue.emailId;
  transporterData.address           = formValue.address;
  transporterData.blacklistFlag     = formValue.blacklistFlag;

  if (this.isEditMode && this.selectedTransporterId) {
    transporterData.transporterId = this.selectedTransporterId;
    transporterData.isActive      = formValue.status;

    this.transporterService.updateTransporter(transporterData).subscribe({
      next: (response) => {
        if (response.status === 'OK') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Transporter updated successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to update transporter.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error updating transporter', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while updating. Please try again.',
          allowOutsideClick: false,
        });
      }
    });

  } else {
    this.transporterService.addTransporter(transporterData).subscribe({
      next: (response) => {
        if (response.status === 'CREATED') {
          Swal.fire({
            position: 'top', icon: 'success', title: 'Success',
            text: response.message || 'Transporter added successfully!',
            allowOutsideClick: false,
          }).then(() => { this.loadData(); this.closeForm(); });
        } else {
          Swal.fire({
            position: 'top', icon: 'error', title: 'Error',
            text: response.message || 'Failed to add transporter.',
            allowOutsideClick: false,
          });
        }
      },
      error: (error) => {
        Swal.fire({
          icon: 'error', title: 'Error adding transporter', position: 'top',
          text: error.error?.message || error.message || 'An error occurred while adding. Please try again.',
          allowOutsideClick: false,
        });
      }
    });
  }
}
  editForm(element: any) {
    this.isEditMode = true;
    this.selectedTransporterId = element.transporterId;

    this.transporterForm.patchValue({
      transporterId: element.transporterId,
      transporterCode: element.transporterCode,
      companyName: element.companyName,
      contactPersonName: element.contactPersonName,
      mobileNumber: element.mobileNumber,
      emailId: element.emailId,
      address: element.address,
      blacklistFlag: element.blacklistFlag,
      status: element.isActive
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteTransporter(element: any) {
    const transporterId = element.transporterId;

    if (!transporterId) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Transporter ID is missing. Cannot proceed with deletion.',
        allowOutsideClick: false,
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this Transporter?',
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then((result) => {
      if (result.isConfirmed) {
        this.transporterService.deleteTransporter(transporterId).subscribe({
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
                text: response.message || 'Transporter deleted successfully!',
                allowOutsideClick: false,
              }).then(() => {
                this.loadData();
                this.closeForm();
              });
            } else {
              Swal.fire({
                icon: 'error',
                title: 'Error',
                text: response.message || 'Failed to delete transporter.',
                position: 'top',
                allowOutsideClick: false
              });
            }
          },
          error: (error) => {
            console.error('Error during deletion:', error);
            Swal.fire({
              icon: 'error',
              title: 'Error deleting transporter',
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
    this.transporterForm.reset();
    this.isEditMode = false;
    this.selectedTransporterId = null;
  }
}