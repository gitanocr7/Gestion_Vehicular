import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import { AuthService } from '../../services/auth.service';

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
  esAdmin = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  get esMecanico(): boolean {
    if (!this.authService.isLoggedIn()) {
      return false;
    }

    const rol = (this.authService.getRole() || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return rol === 'mecanico';
  }

  get puedeVerTalleres(): boolean {
    return true;
  }

  ngOnInit() {
    this.authService.isLoggedIn$.subscribe(status => {
      this.isLogged = status;
      this.usuario = status ? this.authService.getUser() : null;

      const rol = this.authService.getRole();
      this.esAdmin = status &&
        (rol === 'admin' || rol === 'administrador');

      this.cdr.markForCheck();
    });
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