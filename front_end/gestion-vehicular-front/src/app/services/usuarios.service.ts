
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Rol {
  id: number;
  nombre_rol: string;
  descripcion?: string;
}

export interface Usuario {
  id: number;
  nombre: string;
  rut: string;
  correo: string;
  telefono: string | null;
  rol: number;
  estado: boolean;
  fecha_creacion: string;
}

export interface UsuarioCrear {
  nombre: string;
  rut: string;
  correo: string;
  password: string;
  telefono?: string | null;
  rol: number;
  estado: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {

  private readonly apiUrl =
    environment.apiUrl.replace(/\/+$/, '');

  private readonly usuariosUrl = `${this.apiUrl}/usuarios/`;
  private readonly rolesUrl = `${this.apiUrl}/roles/`;

  constructor(private http: HttpClient) {}

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.usuariosUrl);
  }

  listarRoles(): Observable<Rol[]> {
    return this.http.get<Rol[]>(this.rolesUrl);
  }

  obtener(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.usuariosUrl}${id}/`);
  }

  crear(datos: UsuarioCrear): Observable<Usuario> {
    return this.http.post<Usuario>(this.usuariosUrl, datos);
  }

  actualizar(
    id: number,
    datos: Partial<UsuarioCrear>
  ): Observable<Usuario> {
    return this.http.patch<Usuario>(
      `${this.usuariosUrl}${id}/`,
      datos
    );
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.usuariosUrl}${id}/`
    );
  }
}
