
import { Component, OnInit } from '@angular/core';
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

interface RegionChile {
  region: string;
  comunas: string[];
}

interface DatosChile {
  regiones: RegionChile[];
}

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
export class TalleresPage implements OnInit {

  talleres: Taller[] = [];

  cargando = false;
  cargandoComunas = false;

  errorMessage = '';
  terminoBusqueda = '';
  comunaSeleccionada = '';

  comunas: string[] = [];

  constructor(
    private talleresService: TalleresService
  ) {}

  ngOnInit(): void {
    this.cargarComunas();
  }

  async cargarComunas(): Promise<void> {
    this.cargandoComunas = true;
    this.errorMessage = '';

    try {
      const respuesta = await fetch(
        'https://juanbrujo.github.io/chile-regiones-comunas/data/original-simple.json'
      );

      if (!respuesta.ok) {
        throw new Error('No se pudo obtener el listado de comunas.');
      }

      const datos: DatosChile = await respuesta.json();

      this.comunas = datos.regiones
        .flatMap(region => region.comunas)
        .sort((a, b) => a.localeCompare(b, 'es'));

      if (this.comunas.length === 0) {
        throw new Error('El listado de comunas está vacío.');
      }

    } catch (error) {
      console.error('Error al cargar comunas:', error);

      this.errorMessage =
        'No se pudieron cargar las comunas de Chile. Inténtalo nuevamente.';

    } finally {
      this.cargandoComunas = false;
    }
  }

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

  private normalizar(
    valor: string | null | undefined
  ): string {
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
        .map(campo => this.normalizar(campo))
        .some(texto => texto.includes(busqueda))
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
