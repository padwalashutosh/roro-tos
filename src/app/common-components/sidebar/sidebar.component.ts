import { Component, OnInit, HostListener, AfterViewInit, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { AuthService } from 'src/app/auth/auth.service';
import { TokenStorage } from 'src/app/token.storage';

export interface ScreenItem {
  title: string;
  admin?: string;
  link: string;
  icon: string;
}

export interface SubModuleItem {
  title: string;
  icon: string;
  admin?: string;
  link?: string;
  screens?: ScreenItem[];
}

export interface ModuleItem {
  title: string;
  icon: string;
  admin?: string;
  link?: string;
  subModules?: SubModuleItem[];
  screens?: ScreenItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit, AfterViewInit {
  @ViewChild('sidebarContent') sidebarContent!: ElementRef;

  isLoggedIn$: Observable<boolean>;
  menuDto: ModuleItem[] = [];
  isNavOpen = false;
  activeModule: number | null = null;
  activeSubModule: { moduleIndex: number, subModuleIndex: number } | null = null;
  screenHeight: number;
  isMobile = false;
  // mobileBreakpoint = 768;
  mobileBreakpoint = 999;

  constructor(
    private route: Router,
    public authService: AuthService,
    private renderer: Renderer2,
    private tokenStorage: TokenStorage
  ) {
    this.getScreenSize();
    this.checkMobile();
  }

  @HostListener('window:resize', ['$event'])
  getScreenSize(event?: Event) {
    this.screenHeight = window.innerHeight;
    this.checkMobile();
  }

  private checkMobile() {
    this.isMobile = window.innerWidth <= this.mobileBreakpoint;

    // Auto-close sidebar on mobile when resizing to mobile view
    if (this.isMobile && this.isNavOpen) {
      this.closeNav();
    }
  }

ngOnInit() {
  this.isLoggedIn$ = this.authService.isLoggedIn;

  this.menuDto = this.buildMenuFromRbac(
    this.authService.userDetailsWithMenuApiListDto?.menu || []
  );

  const currentUrl = this.route.url;
  const isLoginPage = (currentUrl === '/' || currentUrl === '' || currentUrl === '/#/');

  if (!this.isMobile && !isLoginPage) {
    this.openNav();
  }

  // ✅ Watch for navigation to login page — reset margin
  this.authService.isLoggedIn.subscribe(isLoggedIn => {
    if (!isLoggedIn) {
      // Reset wrapper margin when logged out
      const wrapper = document.getElementById('wrapper');
      if (wrapper) wrapper.style.marginLeft = '0';
      this.isNavOpen = false;
    }
  });
}
  setPageTitle(admin: string) {
    this.authService.setTitle(admin);
  }
  ngAfterViewInit() {
    setTimeout(() => this.adjustSidebarHeight(), 0);
  }

 // ← ADD this adapter method (maps RBAC format → your ModuleItem format)
private buildMenuFromRbac(rbacMenu: any[]): ModuleItem[] {
  return rbacMenu.map(item => {
    const module: ModuleItem = {
      title: item.menuName,
      icon: item.icon,
      admin: item.menuName,
    };

    if (item.subMenu && item.subMenu.length > 0) {
      // Has submenus → map to subModules
      module.subModules = item.subMenu.map((sub: any) => {
        const subItem: SubModuleItem = {
          title: sub.menuName,
          icon: sub.icon,
          admin: sub.menuName,
        };

        if (sub.subMenu && sub.subMenu.length > 0) {
          // 3rd level → screens
          subItem.screens = sub.subMenu.map((screen: any) => ({
            title: screen.menuName,
            icon: screen.icon,
            admin: screen.menuName,
            link: screen.path,
          }));
        } else {
          subItem.link = sub.path;
        }

        return subItem;
      });
    } else {
      // Direct link
      module.link = item.path;
    }

    return module;
  });
}

  adjustSidebarHeight() {
    if (this.sidebarContent) {
      const contentHeight = this.sidebarContent.nativeElement.scrollHeight;
      const maxHeight = this.screenHeight - 120; // Subtract header height
      this.sidebarContent.nativeElement.style.maxHeight = `${maxHeight}px`;
      this.sidebarContent.nativeElement.style.overflowY = 'auto';
    }
  }

  toggleNav() {
    this.isNavOpen = !this.isNavOpen;

    // Only adjust wrapper margin on desktop
    if (!this.isMobile) {
      const wrapper = document.getElementById('wrapper');
      if (wrapper) {
        wrapper.style.marginLeft = this.isNavOpen ? '240px' : '0';
      }
    }

    // Prevent body scroll when sidebar is open on mobile
    if (this.isMobile) {
      if (this.isNavOpen) {
        this.renderer.addClass(document.body, 'sidebar-open');
      } else {
        this.renderer.removeClass(document.body, 'sidebar-open');
      }
    }

    setTimeout(() => this.adjustSidebarHeight(), 300);
  }

  closeNav() {
    this.isNavOpen = false;

    const wrapper = document.getElementById('wrapper');
    if (wrapper) wrapper.style.marginLeft = '0';

    // Remove body scroll lock on mobile
    if (this.isMobile) {
      this.renderer.removeClass(document.body, 'sidebar-open');
    }
  }

  openNav() {
    this.isNavOpen = true;

    // Only adjust wrapper margin on desktop
    if (!this.isMobile) {
      const wrapper = document.getElementById('wrapper');
      if (wrapper) wrapper.style.marginLeft = '240px';
    }

    // Add body scroll lock on mobile
    if (this.isMobile) {
      this.renderer.addClass(document.body, 'sidebar-open');
    }

    setTimeout(() => this.adjustSidebarHeight(), 300);
  }

  // Handle navigation - close sidebar on mobile
  onNavigation() {
    if (this.isMobile) {
      this.closeNav();
    }
  }

  toggleModule(moduleIndex: number) {
    if (this.activeModule === moduleIndex) {
      this.activeModule = null;
      this.activeSubModule = null;
    } else {
      this.activeModule = moduleIndex;
      this.activeSubModule = null;
    }
    setTimeout(() => this.adjustSidebarHeight(), 300);
  }

  toggleSubModule(moduleIndex: number, subModuleIndex: number) {
    if (this.activeSubModule?.moduleIndex === moduleIndex &&
      this.activeSubModule?.subModuleIndex === subModuleIndex) {
      this.activeSubModule = null;
    } else {
      this.activeSubModule = { moduleIndex, subModuleIndex };
    }
    setTimeout(() => this.adjustSidebarHeight(), 300);
  }

  isModuleOpen(moduleIndex: number): boolean {
    return this.activeModule === moduleIndex;
  }

  isSubModuleOpen(moduleIndex: number, subModuleIndex: number): boolean {
    return !!this.activeSubModule &&
      this.activeSubModule.moduleIndex === moduleIndex &&
      this.activeSubModule.subModuleIndex === subModuleIndex;
  }

  calculateMaxHeight(itemsCount: number): string {
    const itemHeight = 40; // Approximate height per item
    const maxHeight = Math.min(itemsCount * itemHeight, this.screenHeight - 200);
    return `${maxHeight}px`;
  }

  onUserHomePage() {
    this.route.navigate(['/home']);
    this.onNavigation();
  }

  openSettings() {
    console.log('Open settings');
    this.onNavigation();
  }

  onLogOut() {
    this.authService.logout();
    this.tokenStorage.signOut();
    this.closeNav();

    this.route.navigate(['/']).then(() => {
      window.location.reload();
    });
  }
}