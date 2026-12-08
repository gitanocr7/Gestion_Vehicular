import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private loginUrl = `${environment.apiUrl.replace(/\/+$/, '')}/login/`;
  private registerUrl = `${environment.apiUrl.replace(/\/+$/, '')}/registro/`;

  // Estado reactivo de la sesión
  public isLoggedIn$ = new BehaviorSubject<boolean>(this.isLoggedIn());

  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<any> {
    return this.http.post<any>(this.loginUrl, credentials).pipe(
      tap(response => {
        if (response?.success) {
          localStorage.setItem('user', JSON.stringify(response));
          this.isLoggedIn$.next(true); // Notifica el inicio de sesión
        }
      })
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post<any>(this.registerUrl, userData);
  }

  logout(): void {
    localStorage.removeItem('user');
    this.isLoggedIn$.next(false); // Notifica el cierre de sesión
  }

  getUser(): any {
    const user = localStorage.getItem('user');

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user);
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  getUsuarioActual(): any {
    return this.getUser();
  }

  isLoggedIn(): boolean {
    const user = this.getUser();
    return !!user?.id && !!user?.token;
  }

  getRole(): string {
    const user = this.getUser();
    return user?.rol?.toString().trim().toLowerCase() ?? '';
  }

  /**
   * Devuelve el rol en minúsculas y sin tildes (ej: "Mecánico" -> "mecanico")
   */
  getNormalizedRole(): string {
    return this.getRole()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  getToken(): string | null {
    const usuario = this.getUser();
    return usuario?.token ?? null;
  }

  // --- Helpers de roles ---

  isAdmin(): boolean {
    const role = this.getNormalizedRole();
    return role === 'administrador' || role === 'admin';
  }

  isMecanico(): boolean {
    return this.getNormalizedRole() === 'mecanico';
  }

  // --- Permisos por módulo ---

  canViewVehiculos(): boolean {
    return this.isAdmin() || this.isMecanico();
  }

  canManageVehiculos(): boolean {
    return this.isAdmin();
  }

  canViewMantenciones(): boolean {
    return this.isAdmin() || this.isMecanico();
  }

  canManageMantenciones(): boolean {
    return this.isAdmin();
  }
}