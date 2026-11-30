
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonIcon,
  IonSearchbar,
  IonSpinner,
  IonButton,
  IonSelect,
  IonSelectOption
} from '@ionic/angular';

import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';
import {
  TalleresService,
  Taller
} from '../../services/talleres.service';

@Component({
  selector: 'app-talleres',
  templateUrl: './talleres.page.html',
  styleUrls: ['./talleres.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SiteNavComponent,
    IonContent,
    IonIcon,
    IonSearchbar,
    IonSpinner,
    IonButton,
    IonSelect,
    IonSelectOption
  ]
})
export class TalleresPage {

  talleres: Taller[] = [];
  cargando = false;
  errorMessage = '';
  terminoBusqueda = '';
  comunaSeleccionada = '';

  comunas: string[] = [
    'Talcahuano',
    'Concepción',
    'Hualpén',
    'Chiguayante',
    'San Pedro de la Paz',
    'Penco',
    'Tomé',
    'Coronel',
    'Lota'
  ];

  constructor(
    private talleresService: TalleresService
  ) {}

  cargarTalleres(): void {
    if (!this.comunaSeleccionada) {
      this.talleres = [];
      this.errorMessage = 'Selecciona una comuna para buscar talleres.';
      return;
    }

    this.cargando = true;
    this.errorMessage = '';
    this.talleres = [];

    this.talleresService.buscarPorComuna(this.comunaSeleccionada)
      .subscribe({
        next: (respuesta) => {
          this.talleres = respuesta.talleres ?? [];
          this.cargando = false;
        },
        error: (err) => {
          console.error('Error al buscar talleres:', err);
          this.cargando = false;
          this.errorMessage =
            err?.error?.mensaje ||
            'No se pudieron cargar los talleres. Inténtalo nuevamente.';
        }
      });
  }

  private normalizar(valor: string | null | undefined): string {
    return (valor ?? '')
      .toString()
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  get talleresFiltrados(): Taller[] {
    const busqueda = this.normalizar(this.terminoBusqueda);

    if (!busqueda) {
      return this.talleres;
    }

    return this.talleres.filter((taller) =>
      [
        taller.nombre,
        taller.direccion,
        taller.telefono
      ]
        .map((campo) => this.normalizar(campo))
        .some((texto) => texto.includes(busqueda))
    );
  }

  urlMapa(taller: Taller): string {
    return `https://www.google.com/maps/search/?api=1&query=${taller.latitud},${taller.longitud}`;
  }

  onBuscar(event: any): void {
    this.terminoBusqueda = event?.detail?.value ?? '';
  }

  limpiarFiltro(): void {
    this.terminoBusqueda = '';
  }
}
