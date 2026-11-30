
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Taller {
  place_id: string;
  nombre: string;
  direccion: string;
  telefono: string | null;
  latitud: number;
  longitud: number;
  origen: string;
}

export interface RespuestaTalleres {
  success: boolean;
  total: number;
  talleres: Taller[];
}

@Injectable({
  providedIn: 'root'
})
export class TalleresService {

  private baseUrl =
    `${environment.apiUrl.replace(/\/+$/, '')}/talleres/buscar/comuna/`;

  constructor(private http: HttpClient) {}

  buscarPorComuna(comuna: string): Observable<RespuestaTalleres> {
    const params = new HttpParams().set('comuna', comuna.trim());

    return this.http.get<RespuestaTalleres>(this.baseUrl, { params });
  }
}
