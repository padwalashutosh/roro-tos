import { Component, OnInit, Renderer2 } from "@angular/core";
import { BehaviorSubject, filter, Observable } from "rxjs";
import { AuthService } from "../auth/auth.service";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";

@Component({
  selector: "app-full-nav-bar",
  templateUrl: "./full-nav-bar.component.html",
  styleUrls: ["./full-nav-bar.component.scss"],
})
export class FullNavBarComponent implements OnInit {
  isLoggedIn$: Observable<boolean> | undefined;
  isAdminLogin: Observable<boolean> | undefined;
  storageLocName: string | undefined;
  plantName: string | undefined;
  showNavbarAndFooterOnly: boolean = false;

  constructor(private authService: AuthService, private router: Router,private renderer: Renderer2) { }

  ngOnInit() {
    this.isLoggedIn$ = this.authService.isLoggedIn;
    //  this.isAdminLogin=this.authService.isAdminLogin;

    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        const currentRoute = this.router.routerState.snapshot.root;
        const routeData = this.extractRouteData(currentRoute);
        this.showNavbarAndFooterOnly = !!routeData?.showNavbarAndFooterOnly; // Use route data to set the flag

        this.updateScrollBehavior();
      });
  }

  ngAfterViewChecked(): void {
    // Update scroll behavior after the view has been checked
    this.updateScrollBehavior();
  }

  private updateScrollBehavior() {
    const currentRoute = this.router.url;
    const body = document.body;

    if (currentRoute === '/' || currentRoute === '') {
      // Disable scrolling
      this.renderer.setStyle(body, 'overflow', 'hidden');
    } else {
      // Enable scrolling
      this.renderer.removeStyle(body, 'overflow');
    }
  }

  private extractRouteData(route: any): any {
    let data = route.data;
    if (route.firstChild) {
      data = { ...data, ...this.extractRouteData(route.firstChild) };
    }
    return data;
  }

}
