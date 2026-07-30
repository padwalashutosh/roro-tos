import { Component, HostListener, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter, Observable, take } from 'rxjs';
import { AuthService } from './auth/auth.service';
import { TokenStorage } from './token.storage';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {
  isLoggedIn$: Observable<boolean>;
  isLoginPage: boolean = true;        // ✅ NEW — controls navbar/footer visibility
  timedOut = false;
  lastPing?: Date = null;
  title = 'angular-idle-timeout';

  constructor(
    private snackBar: MatSnackBar,
    private authService: AuthService,
    private tokenStorage: TokenStorage,
    private router: Router
  ) {
    this.checkOnlineStatus();
  }

 ngOnInit() {
    this.isLoggedIn$ = this.authService.isLoggedIn;

    this.authService.loadStoredUserData();

    // ✅ FIXED: Only redirect to /home if truly on login route
    // Wait for router to be ready before checking URL
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      take(1)  // only first navigation
    ).subscribe((event: NavigationEnd) => {
      const url = event.urlAfterRedirects;
      const isLogin = (url === '/' || url === '');

      this.authService.isLoggedIn.pipe(take(1)).subscribe(isLoggedIn => {
        if (isLoggedIn && isLogin) {
          // Only redirect to home if actually on login page
          this.router.navigate(['/home']);
        }
      });
    });

    // ✅ Watch route changes
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const url = event.urlAfterRedirects;
        const isLogin = (url === '/' || url === '');

        this.isLoginPage = isLogin;

        if (isLogin) {
          this.authService.loggedIn.next(false);
          sessionStorage.clear();
        }

        if (!isLogin) {
          this.scrollToTop();
        }
      });
  }
  private scrollToTop(): void {
    window.scrollTo(0, 0);
    const wrapper = document.querySelector('.wrapper');
    if (wrapper) wrapper.scrollTop = 0;
    const routerOutlet = document.querySelector('router-outlet');
    if (routerOutlet && routerOutlet.nextElementSibling) {
      routerOutlet.nextElementSibling.scrollTop = 0;
    }
  }

  @HostListener('window:offline', ['$event'])
  onOffline(event: Event) {
    this.snackBar.open('You are offline. Please check your internet connection.', 'Close', { duration: 5000 });
  }

  @HostListener('window:online', ['$event'])
  onOnline(event: Event) {
    this.snackBar.open('You are back online!', 'Close', { duration: 5000 });
  }

  private checkOnlineStatus(): void {
    if (!navigator.onLine) {
      this.snackBar.open('You are offline. Please check your internet connection.', 'Close', { duration: 5000 });
    }
  }
}