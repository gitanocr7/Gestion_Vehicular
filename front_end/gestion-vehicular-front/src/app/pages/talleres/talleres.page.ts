import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonIcon,
  IonSearchbar,
  IonSpinner,
  IonButton
} from '@ionic/angular';

import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';
import {
  PuntosInteresService,
  PuntoInteres
} from '../../services/puntos-interes.service';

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
    IonButton
  ]
})
export class TalleresPage implements OnInit {

  talleres: PuntoInteres[] = [];
  cargando = false;
  errorMessage = '';
  terminoBusqueda = '';

  constructor(
    private puntosInteresService: PuntosInteresService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarTalleres();
  }

  cargarTalleres(): void {
    this.cargando = true;
    this.errorMessage = '';

    // Los talleres son puntos de interés de tipo "taller" (lectura pública).
    this.puntosInteresService.listar('taller').subscribe({
      next: (data) => {
        this.talleres = Array.isArray(data) ? data : [];
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar talleres. Código:', err?.status);
        this.cargando = false;
        this.errorMessage =
          'No se pudieron cargar los talleres. Comprueba la conexión con el servidor.';
        this.cdr.detectChanges();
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

  get talleresFiltrados(): PuntoInteres[] {
    const busqueda = this.normalizar(this.terminoBusqueda);

    if (!busqueda) {
      return this.talleres;
    }

    return this.talleres.filter((taller) =>
      [taller.nombre, taller.direccion, taller.descripcion]
        .map((campo) => this.normalizar(campo))
        .some((texto) => texto.includes(busqueda))
    );
  }

  urlMapa(taller: PuntoInteres): string {
    return `https://www.google.com/maps?q=${taller.latitud},${taller.longitud}`;
  }

  onBuscar(event: any): void {
    this.terminoBusqueda = event?.detail?.value ?? '';
  }

  limpiarFiltro(): void {
    this.terminoBusqueda = '';
  }
}