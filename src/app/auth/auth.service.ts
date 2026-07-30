import { Injectable } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { BehaviorSubject, Observable, throwError } from "rxjs";

import { HttpClient } from "@angular/common/http";
import { EnvService } from "../env.service";
import { catchError } from "rxjs/operators";
import { User } from "../interface/user";
import { UserDetailsShortDTO } from "../interface/request/userDetailsShortDTO";
import { Menu } from "../interface/request/menu";

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private pageTitle = new BehaviorSubject<string>('Admin');
  pageTitle$ = this.pageTitle.asObservable();

  setTitle(admin: string) {
    this.pageTitle.next(admin);
  }

  userForm: User = new User();
  userName: string | undefined;
  roleName: string;
  lawyerDtos: any[] = [];
  requestId: number;
  isRejected: boolean = false;
  lawyerDto: any;
  isAdminApproval: boolean = false;
  isPrintApproval: boolean = false;
  menuDto: Menu[] = [];
  userMasterDto: UserDetailsShortDTO = new UserDetailsShortDTO();
  isAdminLogin = new BehaviorSubject<boolean>(true);
  loggedIn = new BehaviorSubject<boolean>(false);
  validCredentials = { username: 'admin', password: 'Admin@123' };
  _loggedInUserName: string = '';
  currentPathUrl: string = '';
  baseUrl = this.env.apiUrl;
  showUserProfileAndHome: boolean = false;

  // ── RBAC additions ──────────────────────────────────────────────
  userDetailsWithMenuApiListDto: any = null;   // full login response DTO
  isSideNavOpen = new BehaviorSubject<boolean>(false);
  // ────────────────────────────────────────────────────────────────

  constructor(
    private router: Router,
    private http: HttpClient,
    public env: EnvService
  ) {
    this.setupNavigationListener();
  }

  private setupNavigationListener() {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        if (event.url !== this.currentPathUrl) {
          this.isRejected = false;
        }
      }
    });
  }

  get isLoggedIn() {
    return this.loggedIn.asObservable();
  }

  get loggedInUserName() {
    return this._loggedInUserName;
  }

  login(user: any) {
    console.log(user);
    this.loggedIn.next(true);
  }

  logout() {
    this.loggedIn.next(false);
    this.isAdminApproval = false;
    this.isRejected = false;
    // ── RBAC: clear stored data on logout ──
    this.userDetailsWithMenuApiListDto = null;
    // ───────────────────────────────────────
    this.router.navigate([""]);
  }

  // ── RBAC: persist full login response ───────────────────────────
  storeUserData(response: any): void {
    this.userDetailsWithMenuApiListDto = response.userDetailsWithMenuApiListDTO;

    // Store in sessionStorage so data survives page refresh
    sessionStorage.setItem(
      'userDetailsWithMenuApiListDto',
      JSON.stringify(response.userDetailsWithMenuApiListDTO)
    );
  }

  // Call this in AppComponent or root to rehydrate after refresh
  loadStoredUserData(): void {
    const stored = sessionStorage.getItem('userDetailsWithMenuApiListDto');
    if (stored) {
      this.userDetailsWithMenuApiListDto = JSON.parse(stored);
      this.loggedIn.next(true);
    }
  }
  // ────────────────────────────────────────────────────────────────

  // ── RBAC: sidebar open/close state ──────────────────────────────
  openSideNav(): void {
    this.isSideNavOpen.next(true);
  }

  closeSideNav(): void {
    this.isSideNavOpen.next(false);
  }
  // ────────────────────────────────────────────────────────────────

  private handleError(error) {
    let errorMessage = `Error: ${error.error.message}`;
    return throwError(errorMessage);
  }
}