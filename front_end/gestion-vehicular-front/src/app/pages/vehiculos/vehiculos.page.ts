import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  IonContent,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonSpinner,
  IonIcon,
  IonBadge,
  IonButton,
  IonInput,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonText
} from '@ionic/angular';

import {
  VehiculosService,
  Vehiculo,
  VehiculoCrear,
  TipoVehiculo
} from '../../services/vehiculos.service';

import { AuthService } from '../../services/auth.service';
import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';

import {
  CATALOGO_VEHICULOS,
  resolverClaveTipoVehiculo
} from './catalogo-vehiculos';

@Component({
  selector: 'app-vehiculos',
  templateUrl: './vehiculos.page.html',
  styleUrls: ['./vehiculos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SiteNavComponent,
    IonContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonSpinner,
    IonIcon,
    IonBadge,
    IonButton,
    IonInput,
    IonItem,
    IonSelect,
    IonSelectOption,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonText
  ]
})
export class VehiculosPage implements OnInit {
  vehiculos: Vehiculo[] = [];
  tiposVehiculo: TipoVehiculo[] = [];

  marcasDisponibles: string[] = [];
  modelosDisponibles: string[] = [];
  claveCatalogoActual: string | null = null;

  cargando = false;
  guardando = false;

  errorMessage = '';
  errorFormulario = '';
  mensajeExito = '';

  terminoBusqueda = '';
  filtroEstado = 'todos';
  mostrarFormulario = false;

  readonly estados = [
    { value: 'todos', label: 'Todos' },
    { value: 'Completado', label: 'Completado' },
    { value: 'Mantención', label: 'En mantención' }
  ];

  formulario: VehiculoCrear = this.formularioVacio();

  constructor(
    private vehiculosService: VehiculosService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  get esAdmin(): boolean {
    if (!this.authService.isLoggedIn()) {
      return false;
    }

    const rol = this.authService.getRole();
    return rol === 'admin' || rol === 'administrador';
  }

  ngOnInit(): void {
    this.cargarVehiculos();
    this.cargarTiposVehiculo();
  }

  private formularioVacio(): VehiculoCrear {
    return {
      patente: '',
      marca: '',
      modelo: '',
      anio: new Date().getFullYear(),
      estado_operativo: 'Completado',
      kilometraje: 0,
      fecha_adquisicion: '',
      tipo_vehiculo: 0,
      imagen: null
    };
  }

  private limpiarSelectoresCatalogo(): void {
    this.marcasDisponibles = [];
    this.modelosDisponibles = [];
    this.claveCatalogoActual = null;
  }

  onTipoVehiculoChange(tipoId: number | string): void {
    this.formulario.marca = '';
    this.formulario.modelo = '';
    this.limpiarSelectoresCatalogo();

    const tipoSeleccionado = this.tiposVehiculo.find(
      (t) => Number(t.id) === Number(tipoId)
    );

    if (!tipoSeleccionado) {
      this.cdr.detectChanges();
      return;
    }

    const clave = resolverClaveTipoVehiculo(tipoSeleccionado.nombre_tipo);
    if (clave && CATALOGO_VEHICULOS[clave]) {
      this.claveCatalogoActual = clave;
      this.marcasDisponibles = Object.keys(CATALOGO_VEHICULOS[clave]);
    }

    this.cdr.detectChanges();
  }

  onMarcaChange(marcaSeleccionada: string): void {
    this.formulario.modelo = '';
    this.modelosDisponibles = [];

    if (this.claveCatalogoActual && marcaSeleccionada) {
      this.modelosDisponibles =
        CATALOGO_VEHICULOS[this.claveCatalogoActual][marcaSeleccionada] || [];
    }

    this.cdr.detectChanges();
  }

  cargarVehiculos(): void {
    this.cargando = true;
    this.errorMessage = '';

    const filtros: { search?: string; estado?: string } = {};

    if (this.terminoBusqueda.trim()) {
      filtros.search = this.terminoBusqueda.trim();
    }

    if (this.filtroEstado !== 'todos') {
      filtros.estado = this.filtroEstado;
    }

    this.vehiculosService.listar(filtros).subscribe({
      next: (data) => {
        this.vehiculos = data;
        this.cargando = false;

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar vehículos:', err);

        this.errorMessage =
          'No se pudo cargar la flota. Comprueba la conexión con Django.';

        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

cargarTiposVehiculo(): void {
    this.vehiculosService.listarTipos().subscribe({
      next: (data) => {
        this.tiposVehiculo = (data || [])
          .filter((t) => {
            const nombre = t.nombre_tipo
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '');
            return !nombre.includes('policia');
          })
          .sort((a, b) => a.nombre_tipo.localeCompare(b.nombre_tipo, 'es'));

        if (this.tiposVehiculo.length === 0) {
          this.errorFormulario =
            'La API respondió, pero no hay tipos de vehículos registrados.';
        } else {
          this.errorFormulario = '';
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar tipos de vehículos:', err);

        this.errorFormulario =
          `No se pudieron cargar los tipos de vehículos. HTTP: ${
            err.status || 'sin conexión'
          }`;

        this.cdr.detectChanges();
      }
    });
  }

  onBuscar(event: any): void {
    this.terminoBusqueda = event.detail.value ?? '';
    this.cargarVehiculos();
  }

  onFiltroEstado(event: any): void {
    this.filtroEstado = event.detail.value;
    this.cargarVehiculos();
  }

  limpiarFiltro(): void {
    this.terminoBusqueda = '';
    this.filtroEstado = 'todos';
    this.cargarVehiculos();
  }

  abrirFormulario(): void {
    if (!this.esAdmin) {
      this.errorFormulario =
        'Solo un administrador puede registrar vehículos.';
      return;
    }

    this.errorFormulario = '';
    this.mensajeExito = '';
    this.formulario = this.formularioVacio();
    this.limpiarSelectoresCatalogo();
    this.mostrarFormulario = true;

    if (this.tiposVehiculo.length === 0) {
      this.cargarTiposVehiculo();
    }
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.errorFormulario = '';
    this.formulario = this.formularioVacio();
    this.limpiarSelectoresCatalogo();
  }

  registrarVehiculo(): void {
    if (!this.esAdmin) {
      this.errorFormulario =
        'Solo un administrador puede registrar vehículos.';
      return;
    }

    const patente = this.formulario.patente.trim().toUpperCase();
    const marca = this.formulario.marca.trim();
    const modelo = this.formulario.modelo.trim();
    const anio = Number(this.formulario.anio);
    const kilometraje = Number(this.formulario.kilometraje);
    const tipo = Number(this.formulario.tipo_vehiculo);

    if (
      !patente ||
      !marca ||
      !modelo ||
      !this.formulario.fecha_adquisicion ||
      !Number.isInteger(anio) ||
      anio < 1900 ||
      anio > new Date().getFullYear() + 1 ||
      !Number.isInteger(kilometraje) ||
      kilometraje < 0 ||
      !Number.isInteger(tipo) ||
      tipo <= 0
    ) {
      this.errorFormulario =
        'Completa los campos obligatorios con valores válidos.';
      return;
    }

    const datos: VehiculoCrear = {
      ...this.formulario,
      patente,
      marca,
      modelo,
      anio,
      kilometraje,
      tipo_vehiculo: tipo
    };

    this.guardando = true;
    this.errorFormulario = '';
    this.mensajeExito = '';

    this.vehiculosService.crear(datos).subscribe({
      next: (vehiculo) => {
        this.guardando = false;

        this.mensajeExito =
          `Vehículo ${vehiculo.patente} registrado correctamente.`;

        this.mostrarFormulario = false;
        this.formulario = this.formularioVacio();
        this.limpiarSelectoresCatalogo();

        this.terminoBusqueda = '';
        this.filtroEstado = 'todos';

        this.cargarVehiculos();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al registrar vehículo:', err);

        this.guardando = false;

        if (err.status === 400) {
          if (err.error?.patente) {
            this.errorFormulario =
              'La patente ya está registrada o no tiene un formato válido.';
          } else {
            this.errorFormulario =
              'Revisa los datos ingresados. Django rechazó uno o más campos.';
          }
        } else if (err.status === 401 || err.status === 403) {
          this.errorFormulario =
            'No tienes autorización para registrar vehículos.';
        } else {
          this.errorFormulario =
            'No se pudo registrar el vehículo. Verifica la conexión con Django.';
        }

        this.cdr.detectChanges();
      }
    });
  }

  colorEstado(estado: string): string {
    const normalizado = (estado || '').trim().toLowerCase();

    if (normalizado === 'completado') return 'success';
    if (normalizado === 'mantención') return 'warning';

    return 'medium';
  }
}