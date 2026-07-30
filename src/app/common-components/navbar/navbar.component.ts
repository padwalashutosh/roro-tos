import { Component, ElementRef, HostListener, OnInit, Renderer2, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { Observable } from "rxjs";
import { AuthService } from "src/app/auth/auth.service";
import { TokenStorage } from "src/app/token.storage";

@Component({
  selector: "app-navbar",
  templateUrl: "./navbar.component.html",
  styleUrls: ["./navbar.component.scss"],
})
export class NavbarComponent implements OnInit {
  userName: string | undefined;
  roleName: string
  userEmail: string = "admin@example.com";
  isDropDown: boolean = false;
  isLoggedIn$: Observable<boolean> | undefined;

  constructor(
    private route: Router,
    public authService: AuthService,
    private renderer: Renderer2,
    private tokenStorage: TokenStorage
  ) { }

  ngOnInit() {
    // this.userName = this.authService.userMasterDto.userId;
    this.isLoggedIn$ = this.authService.isLoggedIn;
    this.authService.pageTitle$.subscribe(admin => {
      if (admin === 'Admin') {
        console.log(admin, 'admin');

        this.userName = `${admin}`;
      } else {
        console.log(admin, 'admin');

        this.userName = `${admin} Operator`;
      }

    });
    // You can set the actual user email here
    // this.userEmail = this.authService.userMasterDto.email;
  }

  onLogOut() {
    this.authService.logout();
    this.tokenStorage.signOut();
    const sidenav = document.getElementById('mySidenav');
    const wrapper = document.getElementById('wrapper');
    if (sidenav) sidenav.style.width = '0';
    if (wrapper) wrapper.style.marginLeft = '0';

    this.route.navigate(['/']).then(() => {
      window.location.reload();
    });
  }

  onUserHomePage() {
    this.route.navigate(['/home']);
  }
}