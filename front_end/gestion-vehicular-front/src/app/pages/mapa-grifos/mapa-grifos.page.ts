import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import * as L from 'leaflet';

import {
  IonButton,
  IonChip,
  IonContent,
  IonIcon,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonSpinner
} from '@ionic/angular';

import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';
import { PuntosInteresService, PuntoInteres } from '../../services/puntos-interes.service';
import { TalleresService, Taller } from '../../services/talleres.service';

interface RegionChile {
  region: string;
  comunas: string[];
}

interface DatosChile {
  regiones: RegionChile[];
}

@Component({
  selector: 'app-mapa-grifos',
  templateUrl: './mapa-grifos.page.html',
  styleUrls: ['./mapa-grifos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SiteNavComponent,
    IonContent,
    IonIcon,
    IonChip,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonButton,
    IonSpinner,
    IonSegment,
    IonSegmentButton
  ]
})
export class MapaGrifosPage implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('mapaContainer', { static: false }) mapaContainer?: ElementRef<HTMLDivElement>;

  vistaActiva: 'interactivo' | 'sig' = 'interactivo';
  mapaBomberosUrl!: SafeResourceUrl;

  private map?: L.Map;
  private resizeObserver?: ResizeObserver;
  private capaTalleres = L.layerGroup();
  private marcadoresTalleres = new Map<string, L.Marker>();

  comunas: string[] = [];
  comunaSeleccionada = '';
  cargandoComunas = false;
  cargandoTalleres = false;
  errorMessage = '';

  talleresEnMapa: Taller[] = [];
  puntos: PuntoInteres[] = [];

  constructor(
    private sanitizer: DomSanitizer,
    private puntosInteresService: PuntosInteresService,
    private talleresService: TalleresService
  ) {}

  ngOnInit(): void {
    this.mapaBomberosUrl = this.sanitizer.bypassSecurityTrustResourceUrl('https://sig.bomberos.cl/');
    this.cargarComunas();
    this.cargarPuntos();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.inicializarMapaSiCorresponde(), 100);
  }

  ionViewDidEnter(): void {
    this.inicializarMapaSiCorresponde();
    setTimeout(() => this.map?.invalidateSize(), 200);
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }

  cambiarVista(): void {
    if (this.vistaActiva === 'interactivo') {
      setTimeout(() => this.map?.invalidateSize(), 150);
    }
  }

  private inicializarMapaSiCorresponde(): void {
    if (this.map || !this.mapaContainer?.nativeElement) {
      return;
    }

    const contenedor = this.mapaContainer.nativeElement;

    this.map = L.map(contenedor, {
      center: [-33.4489, -70.6693],
      zoom: 13,
      preferCanvas: true
    });

    const capaOSM = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }
    );

    const capaSatelite = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      {
        maxZoom: 19,
        attribution: '&copy; Esri'
      }
    );

    capaOSM.addTo(this.map);
    this.capaTalleres.addTo(this.map);

    L.control
      .layers(
        {
          'OpenStreetMap': capaOSM,
          'Vista Satélite': capaSatelite
        },
        {
          'Talleres Mecánicos': this.capaTalleres
        }
      )
      .addTo(this.map);

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(() => {
        this.map?.invalidateSize();
      });
      this.resizeObserver.observe(contenedor);
    }

    setTimeout(() => this.map?.invalidateSize(), 300);
  }

  async cargarComunas(): Promise<void> {
    this.cargandoComunas = true;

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
    } catch (error) {
      console.error('Error al cargar comunas:', error);
      this.errorMessage = 'No se pudieron cargar las comunas de Chile.';
    } finally {
      this.cargandoComunas = false;
    }
  }

  cargarPuntos(): void {
    this.puntosInteresService.listar().subscribe({
      next: (data) => {
        this.puntos = data ?? [];
      },
      error: (err) => {
        console.error('Error al cargar puntos de interés:', err);
      }
    });
  }

  cargarTalleresPorComuna(): void {
    if (!this.comunaSeleccionada) {
      this.limpiarTalleres();
      this.errorMessage = 'Selecciona una comuna para buscar talleres.';
      return;
    }

    this.cargandoTalleres = true;
    this.errorMessage = '';

    this.talleresService.buscarPorComuna(this.comunaSeleccionada).subscribe({
      next: (respuesta) => {
        const talleres = respuesta?.talleres ?? [];
        this.renderizarTalleres(talleres);
        this.cargandoTalleres = false;

        if (this.talleresEnMapa.length === 0) {
          this.errorMessage = `No se encontraron talleres con ubicación en ${this.comunaSeleccionada}.`;
        }
      },
      error: (err) => {
        console.error('Error al buscar talleres:', err);
        this.cargandoTalleres = false;
        this.limpiarTalleres();
        this.errorMessage =
          err?.error?.mensaje || 'No se pudieron cargar los talleres. Inténtalo nuevamente.';
      }
    });
  }

  private limpiarTalleres(): void {
    this.capaTalleres.clearLayers();
    this.marcadoresTalleres.clear();
    this.talleresEnMapa = [];
  }

  private renderizarTalleres(talleres: Taller[]): void {
    this.limpiarTalleres();

    const bounds: L.LatLngExpression[] = [];

    for (const taller of talleres) {
      const coords = this.extraerCoordenadas(taller);
      if (!coords) {
        continue;
      }

      const [lat, lng] = coords;
      this.talleresEnMapa.push(taller);
      bounds.push([lat, lng]);

      const marker = L.marker([lat, lng], {
        icon: this.crearIconoTaller()
      });

      marker.bindPopup(this.construirPopupTaller(taller, lat, lng), {
        maxWidth: 300
      });

      marker.addTo(this.capaTalleres);
      this.marcadoresTalleres.set(this.claveTaller(taller), marker);
    }

    if (this.map && bounds.length > 0) {
      this.map.fitBounds(L.latLngBounds(bounds), {
        padding: [40, 40],
        maxZoom: 14
      });
    }
  }

  private crearIconoTaller(): L.DivIcon {
    return L.divIcon({
      className: 'custom-map-marker',
      html: `
        <div class="pin-circle pin-taller" title="Taller Mecánico">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/>
          </svg>
        </div>
      `,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
      popupAnchor: [0, -20]
    });
  }

  private construirPopupTaller(taller: Taller, lat: number, lng: number): string {
    const ubicacion = taller.direccion || this.comunaSeleccionada || 'No informada';
    const descripcion = [
      `Taller mecánico en ${this.comunaSeleccionada || 'la comuna seleccionada'}.`,
      taller.origen ? `Fuente: ${taller.origen}` : ''
    ]
      .filter(Boolean)
      .join(' ');
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

    return `
      <div class="mapa-popup">
        <div class="popup-header">
          <span class="popup-dot dot-taller"></span>
          <h4>${this.escapeHtml(taller.nombre)}</h4>
        </div>
        <p class="popup-row"><strong>Ubicación:</strong> ${this.escapeHtml(ubicacion)}</p>
        ${taller.telefono ? `<p class="popup-row"><strong>Teléfono:</strong> ${this.escapeHtml(taller.telefono)}</p>` : ''}
        <div class="popup-desc">
          <strong>Descripción:</strong><br/>
          ${this.escapeHtml(descripcion)}
        </div>
        <a class="popup-link" href="${googleMapsUrl}" target="_blank" rel="noopener noreferrer">
          Abrir en Google Maps &rarr;
        </a>
      </div>
    `;
  }

  enfocarTaller(taller: Taller): void {
    this.vistaActiva = 'interactivo';
    const marker = this.marcadoresTalleres.get(this.claveTaller(taller));
    if (marker && this.map) {
      setTimeout(() => {
        this.map?.invalidateSize();
        this.mapaContainer?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.map?.setView(marker.getLatLng(), 16, { animate: true });
        marker.openPopup();
      }, 100);
    }
  }

  enfocarPunto(punto: PuntoInteres): void {
    const coords = this.extraerCoordenadas(punto);
    if (!coords || !this.map) {
      return;
    }

    this.vistaActiva = 'interactivo';
    setTimeout(() => {
      this.map?.invalidateSize();
      this.mapaContainer?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      this.map?.setView(coords, 16, { animate: true });
    }, 100);
  }

  etiquetaTipo(tipo: string): string {
    const etiquetas: Record<string, string> = {
      grifo: 'Grifo',
      taller: 'Taller / Local de reparación',
      otro: 'Otro punto de interés'
    };
    return etiquetas[tipo] || tipo;
  }

  colorChip(tipo: string): string {
    if (tipo === 'grifo') return 'primary';
    if (tipo === 'taller') return 'warning';
    return 'medium';
  }

  private extraerCoordenadas(item: any): [number, number] | null {
    const rawLat = item?.latitud ?? item?.lat;
    const rawLng = item?.longitud ?? item?.lng;
    const lat = Number(rawLat);
    const lng = Number(rawLng);

    if (
      rawLat === undefined ||
      rawLng === undefined ||
      rawLat === null ||
      rawLng === null ||
      Number.isNaN(lat) ||
      Number.isNaN(lng) ||
      (lat === 0 && lng === 0)
    ) {
      return null;
    }

    return [lat, lng];
  }

  private claveTaller(t: Taller): string {
    return `${t.place_id || ''}-${t.nombre}-${t.latitud}-${t.longitud}`;
  }

  private escapeHtml(texto: string): string {
    return String(texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}