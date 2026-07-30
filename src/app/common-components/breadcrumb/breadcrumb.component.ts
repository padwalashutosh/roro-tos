// breadcrumb.component.ts
import { Component, OnInit, HostBinding } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { Observable } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
  selector: 'app-breadcrumb',
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss']
})
export class BreadcrumbComponent implements OnInit {
  breadcrumbs: Array<{ title: string, link: string }> = [];
  isLoggedIn$: Observable<boolean> | undefined;
  
  // Optional: Add a compact mode input for different layouts
  @HostBinding('class.breadcrumb-compact') compactMode = false;

  constructor(private router: Router, private authService: AuthService) { }

  ngOnInit() {
    this.isLoggedIn$ = this.authService.isLoggedIn;

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.buildBreadcrumbs();
    });
  }

  private buildBreadcrumbs() {
    const url = this.router.url;
    const segments = url.split('/').filter(segment => segment !== '');

    this.breadcrumbs = [];
    let accumulatedPath = '';

    segments.forEach((segment, index) => {
      accumulatedPath += `/${segment}`;

      // Decode URI component and format for display
      const title = this.formatBreadcrumbTitle(decodeURIComponent(segment));

      this.breadcrumbs.push({
        title: title,
        link: accumulatedPath
      });
    });
  }

  private formatBreadcrumbTitle(title: string): string {
    // Replace all special characters with spaces and trim
    title = title.replace(/[-_+]/g, ' ').trim();

    // Capitalize first letter of each word
    return title.split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }
}