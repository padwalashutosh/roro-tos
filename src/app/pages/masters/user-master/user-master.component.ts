import { AfterViewInit, Component, OnInit, Renderer2, ViewChild, ViewEncapsulation } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource } from '@angular/material/table';
import { UserMasterService } from 'src/app/services/user-master.service';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import Swal from 'sweetalert2';
import { noZeroPrefix } from 'src/app/common-components/custom-validator/noZeroPrefix';
import { SmartAlignService } from 'src/app/services/smartAlignService';
import { SharedUtilsService } from 'src/app/services/shared-utils.service';
import { UsersDto } from 'src/app/interface/request/userDto';
import { UserRequestDto } from 'src/app/interface/request/userRequestDto';
import { formatDate } from '@angular/common';

const mobilePattern = /^[1-9]\d{9}$/;
const emailPattern = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

@Component({
  selector: 'app-user-master',
  templateUrl: './user-master.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class UserMasterComponent implements OnInit, AfterViewInit {

  displayedColumns: string[] = [
    'srno', 'userId', 'userName', 'fullName', 'email', 'contactNo', 'role', 'status', 'actions'
  ];

  dataSource: MatTableDataSource<any> = new MatTableDataSource();
  @ViewChild(MatPaginator, { static: true }) paginator!: MatPaginator;

  pageSize = 5;
  currentPage = 0;
  pageSizeOptions: number[] = [5, 10, 20, 50, 100, 200, 300, 400, 500];
  totalRows = 0;

  isEditMode = false;
  hidePassword = true;
  userForm: FormGroup;
  searchForm: FormGroup;

  roles: any[] = [];

  originalUserId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private renderer: Renderer2,
    private userMasterService: UserMasterService,
    private sharedUtils: SharedUtilsService,
    private alignService: SmartAlignService
  ) { }

  ngOnInit(): void {
    this.initForms();
    this.setupFormSubscriptions();
    this.loadRoles();
    this.getAllUserData();
  }

  ngAfterViewInit(): void {
    this.disableAutocomplete();
  }

  getAlign(value: any): string {
    return this.alignService.getAlignClass(value);
  }

  get f() { return this.userForm.controls; }

  // ─── Form Init ──────────────────────────────────────────────────────────────

  private initForms(): void {
    this.userForm = this.fb.group({
      userName:    ['', Validators.required],
      firstName:   ['', Validators.required],
      lastName:    ['', Validators.required],
      email:       ['', [Validators.pattern(emailPattern)]],
      contactNo:   ['', [
        Validators.pattern(mobilePattern),
        Validators.minLength(10),
        Validators.maxLength(10),
        noZeroPrefix()
      ]],
      roleName:    ['', Validators.required],
      userRoleId:  [null],
      dob:         [null],
      password:    ['', [Validators.required, Validators.maxLength(10)]],
      status:      [true],
    });

    this.searchForm = this.fb.group({
      searchQuery:  [''],
      statusFilter: ['']
    });
  }

  // ─── Search Subscriptions ────────────────────────────────────────────────────

  setupFormSubscriptions(): void {
    this.searchForm.get('searchQuery')?.valueChanges
      .pipe(debounceTime(500), distinctUntilChanged())
      .subscribe(() => this.applyFilter());

    this.searchForm.get('statusFilter')?.valueChanges
      .pipe(distinctUntilChanged())
      .subscribe(() => this.applyFilter());
  }

  // ─── Load Roles ──────────────────────────────────────────────────────────────

  private loadRoles(): void {
    this.userMasterService.getAllRoles().subscribe({
      next: (response) => {
        if (response.status === 'OK' && response.data?.content) {
          this.roles = response.data.content;
        }
      },
      error: (error) => {
        console.error('Error loading roles:', error);
        this.showError('Error loading roles', error.message);
      }
    });
  }

  // ─── Role Popup ──────────────────────────────────────────────────────────────

  async openRolePopup(): Promise<void> {
    const selected = await this.sharedUtils.openSearchableTableDropdown({
      title: 'Select Role',
      data: this.roles,
      displayFields: ['userRoleName'],
      columnHeaders: {
        userRoleName: 'Role Name',
      },
      valueField: 'userRoleId',
      width: 600,
      allowOutsideClick: false,
    });

    if (selected) {
      this.userForm.get('roleName').setValue(selected.userRoleName);
      this.userForm.get('userRoleId').setValue(selected.userRoleId);
    }
  }

  clearRole(): void {
    this.userForm.get('roleName').reset();
    this.userForm.get('userRoleId').reset();
  }



  disableAutocomplete(): void {
    setTimeout(() => {
      ['email', 'password'].forEach(field => {
        const el = document.getElementById(field);
        if (el) {
          this.renderer.setAttribute(el, 'autocomplete', 'new-' + field);
          this.renderer.setAttribute(el, 'autocorrect', 'off');
          this.renderer.setAttribute(el, 'autocapitalize', 'none');
          this.renderer.setProperty(el, 'autocomplete', 'off');
        }
      });
    }, 300);
  }

  allowOnlyNumbers(event: KeyboardEvent): void {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  private showError(title: string, message: string): void {
    Swal.fire({ position: 'top', icon: 'error', title, text: message, allowOutsideClick: false });
  }

  // ─── Load Table Data ─────────────────────────────────────────────────────────

  getAllUserData(): void {
    const searchQuery = (this.searchForm.get('searchQuery')?.value || '').trim();
    const statusFilterValue = this.searchForm.get('statusFilter')?.value;

    const searchFilterDto: any = {
      page: this.currentPage,
      size: this.pageSize,
    };

    if (searchQuery) {
      searchFilterDto.query = searchQuery;
    }

    if (statusFilterValue !== '' && statusFilterValue !== null && statusFilterValue !== undefined) {
      searchFilterDto.status = statusFilterValue;
    }

    this.userMasterService.getUserByPagination(searchFilterDto).subscribe({
      next: (response) => {
        this.dataSource = new MatTableDataSource();
        if (response.status === 'OK') {
          this.dataSource = new MatTableDataSource(response.data.content);
          setTimeout(() => {
            this.paginator.pageIndex = this.currentPage;
            this.paginator.length = response.data.totalElements;
            this.totalRows = response.data.totalElements;
          });
        } else {
          this.paginator.pageIndex = 0;
          this.paginator.length = 0;
          this.totalRows = 0;
        }
      },
      error: (error) => {
        Swal.fire({
          position: 'top', icon: 'error',
          title: 'Error loading user data', text: error.message, allowOutsideClick: false,
        });
      }
    });
  }

  applyFilter(): void {
    this.currentPage = 0;
    this.getAllUserData();
  }

  clearSearch(): void {
    this.searchForm.reset({ searchQuery: '', statusFilter: '' });
    this.applyFilter();
  }

  pageChanged(event: any): void {
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    this.getAllUserData();
  }

  // ─── Form Actions ─────────────────────────────────────────────────────────────

  editForm(user: any): void {
    this.isEditMode = true;
    this.originalUserId = user.id;

    // Disable password — hidden in edit mode, must be excluded from validation
    this.userForm.get('password').disable();

    window.scrollTo({ top: 0, behavior: 'smooth' });

    const role = user.roles?.[0];

    this.userForm.patchValue({
      userName:   user.userName    || '',
      firstName:  user.firstName   || '',
      lastName:   user.lastName    || '',
      email:      user.email       || '',
      contactNo:  user.phoneNumber || '',
      roleName:   role?.roleName   || '',
      userRoleId: role?.roleId     || null,
      dob:        user.dob ? new Date(user.dob) : null,
      status:     user.isActive,
    });
  }

  resetFormAndState(): void {
    // Re-enable password for add mode
    this.userForm.get('password').enable();

    this.userForm.reset({
      userName:   '',
      firstName:  '',
      lastName:   '',
      email:      '',
      contactNo:  '',
      roleName:   '',
      userRoleId: null,
      dob:        null,
      password:   '',
      status:     true,
    });

    this.userForm.markAsUntouched();
    this.userForm.markAsPristine();

    this.isEditMode = false;
    this.originalUserId = null;
    this.hidePassword = true;
  }

  closeForm(): void {
    this.resetFormAndState();
  }

  saveUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    // Build UsersDto
    const usersDto = new UsersDto();
    usersDto.userName    = this.f['userName'].value;
    usersDto.firstName   = this.f['firstName'].value;
    usersDto.lastName    = this.f['lastName'].value;
    usersDto.email       = this.f['email'].value || '';
    usersDto.phoneNumber = this.f['contactNo'].value;
    usersDto.isActive    = this.isEditMode ? this.f['status'].value : true;

    // Format dob as yyyy-MM-dd string if provided (backend expects this format)
    const dobValue = this.f['dob'].value;
    if (dobValue) {
      usersDto.dob = formatDate(dobValue, 'yyyy-MM-dd', 'en-IN');
    }

    // Password only sent on add — field is hidden in edit mode
    if (!this.isEditMode) {
      usersDto.password = this.f['password'].value;
    }

    // Build UserRequestDto — roleId is an array as per the DTO
    const userRequestDto = new UserRequestDto();
    userRequestDto.roleId   = [this.f['userRoleId'].value];  // hidden control holds the id
    userRequestDto.usersDto = usersDto;

    if (this.isEditMode) {
      // UPDATE — pass id in URL, full UserRequestDto in body
      usersDto.id = this.originalUserId;

      this.userMasterService.updateUser(userRequestDto, this.originalUserId).subscribe({
        next: (data) => {
          if (data.status === 'OK') {
            Swal.fire({ position: 'top', icon: 'success', title: 'Success', text: data.message, allowOutsideClick: false })
              .then(result => { if (result.isConfirmed) { this.resetFormAndState(); this.getAllUserData(); } });
          } else {
            Swal.fire({ position: 'top', icon: 'error', title: 'Error', text: data.message, allowOutsideClick: false });
          }
        },
        error: (error) => {
          Swal.fire({ position: 'top', icon: 'error', title: 'Error updating user', text: error.message || 'An unexpected error occurred', allowOutsideClick: false });
        }
      });
    } else {
      // ADD — send UserRequestDto as body
      this.userMasterService.addUser(userRequestDto).subscribe({
        next: (data) => {
          if (data.status === 'CREATED' || data.status === 'OK') {
            Swal.fire({ position: 'top', icon: 'success', title: 'Success', text: data.message, allowOutsideClick: false })
              .then(result => { if (result.isConfirmed) { this.resetFormAndState(); this.getAllUserData(); } });
          } else {
            Swal.fire({ position: 'top', icon: 'error', title: 'Error', text: data.message, allowOutsideClick: false });
          }
        },
        error: (error) => {
          Swal.fire({ position: 'top', icon: 'error', title: 'Error adding user', text: error.message || 'An unexpected error occurred', allowOutsideClick: false });
        }
      });
    }
  }

  deleteUser(element: any): void {
    Swal.fire({
      title: 'Delete User?',
      text: `Do you really want to delete the user: ${element.userName || 'this user'}?`,
      icon: 'warning',
      background: '#f6f6f6',
      showCancelButton: true,
      confirmButtonColor: '#ff5500',
      cancelButtonColor: '#807474',
      confirmButtonText: 'Yes, delete it!',
      allowOutsideClick: false,
    }).then(result => {
      if (result.isConfirmed) {
        this.userMasterService.deleteUser(element.id).subscribe({
          next: (data) => {
            const totalItemsAfterDelete = this.paginator.length - 1;
            const lastPageIndex = Math.ceil(totalItemsAfterDelete / this.paginator.pageSize) - 1;
            if (this.paginator.pageIndex > lastPageIndex) {
              this.currentPage = Math.max(0, lastPageIndex);
            }

            if (data.status === 'OK') {
              Swal.fire({ position: 'top', icon: 'success', title: 'Success', text: data.message, allowOutsideClick: false })
                .then(r => { if (r.isConfirmed) { this.getAllUserData(); } });
            } else {
              Swal.fire({ position: 'top', icon: 'error', title: 'Error', text: data.message, allowOutsideClick: false });
            }
          },
          error: (error) => {
            Swal.fire({ position: 'top', icon: 'error', title: 'Error deleting user', text: error.message || 'An unexpected error occurred', allowOutsideClick: false });
          }
        });
      }
    });
  }
}