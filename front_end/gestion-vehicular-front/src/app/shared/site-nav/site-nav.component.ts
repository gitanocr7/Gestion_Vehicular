
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  NavigationEnd
} from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-site-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './site-nav.component.html',
  styleUrls: ['./site-nav.component.scss']
})
export class SiteNavComponent implements OnInit {
  isLogged = false;
  usuario: any = null;
  showDropdown = false;
  isMenuOpen = false;
  isHomePage = false;

  esAdmin = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.checkIfHome(this.router.url);

    this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        )
      )
      .subscribe((event: NavigationEnd) => {
        this.checkIfHome(event.urlAfterRedirects || event.url);
        this.cdr.markForCheck();
      });

    this.authService.isLoggedIn$.subscribe(status => {
      this.isLogged = status;
      this.usuario = status ? this.authService.getUser() : null;

      const rol = this.authService.getRole();
      this.esAdmin = status &&
        (rol === 'admin' || rol === 'administrador');

      this.cdr.markForCheck();
    });
  }

  private checkIfHome(url: string) {
    const cleanUrl = url.split('?')[0];
    this.isHomePage = cleanUrl === '/' || cleanUrl === '/index';
  }

  toggleDropdown() {
    this.showDropdown = !this.showDropdown;
    this.cdr.markForCheck();
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
    this.cdr.markForCheck();
  }

  closeMenu() {
    this.isMenuOpen = false;
    this.cdr.markForCheck();
  }

  logout() {
    this.showDropdown = false;
    this.authService.logout();
    this.closeMenu();
    this.router.navigate(['/login']);
  }
}
