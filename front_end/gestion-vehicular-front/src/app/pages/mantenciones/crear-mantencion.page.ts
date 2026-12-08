import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import {
  AlertController,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar
} from '@ionic/angular';

import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';
import { AuthService } from '../../services/auth.service';
import { MantencionesService } from '../../services/mantenciones.service';
import {
  VehiculosService,
  Vehiculo
} from '../../services/vehiculos.service';
import {
  TalleresService,
  Taller
} from '../../services/talleres.service';
import { environment } from '../../../environments/environment';

interface RegionChile {
  region: string;
  comunas: string[];
}

interface DatosChile {
  regiones: RegionChile[];
}

type FormularioMantencion = {
  vehiculo: number | string;
  comuna: string;
  taller: string;
  usuario_responsable: number | string;
  tipo_mantencion: string;
  fecha_programada: string;
  fecha_realizada: string;
  estado: string;
  km_actual: number;
  observaciones: string;
  costo_total: number;
};

@Component({
  selector: 'app-crear-mantencion',
  standalone: true,
  templateUrl: './crear-mantencion.page.html',
  styleUrls: ['./crear-mantencion.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SiteNavComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonTextarea
  ]
})
export class CrearMantencionPage {
  guardando = false;
  cargandoVehiculos = false;
  cargandoUsuarios = false;
  cargandoComunas = false;
  cargandoTalleres = false;

  // true cuando la ruta es /mantenciones/editar/:id
  modoEdicion = false;
  private mantencionId: number | null = null;

  vehiculos: Vehiculo[] = [];
  usuarios: any[] = [];
  comunas: string[] = [];
  comunaSeleccionada = '';
  talleres: Taller[] = [];

  private usuariosUrl =
    `${environment.apiUrl.replace(/\/+$/, '')}/usuarios/`;

  formulario: FormularioMantencion = this.formularioVacio();

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private mantencionesService: MantencionesService,
    private vehiculosService: VehiculosService,
    private talleresService: TalleresService,
    private http: HttpClient,
    private alertController: AlertController,
    private cdr: ChangeDetectorRef
  ) {}

  private formularioVacio(): FormularioMantencion {
    return {
      vehiculo: '',
      comuna: '',
      taller: '',
      usuario_responsable: '',
      tipo_mantencion: 'Preventiva',
      fecha_programada: '',
      fecha_realizada: '',
      estado: 'Pendiente',
      km_actual: 0,
      observaciones: '',
      costo_total: 0
    };
  }

  /**
   * Ionic guarda las páginas en memoria y reutiliza la misma instancia,
   * por eso ngOnInit solo corre la primera vez. Este método corre cada
   * vez que se entra a la página, y deja el formulario limpio.
   */
  ionViewWillEnter(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }

    const rol = this.authService.getRole().trim().toLowerCase();

    if (!['admin', 'administrador'].includes(rol)) {
      this.router.navigate(['/mantenciones']);
      return;
    }

    const idRuta = this.route.snapshot.paramMap.get('id');
    const id = idRuta ? Number(idRuta) : NaN;

    this.modoEdicion = Number.isInteger(id) && id > 0;
    this.mantencionId = this.modoEdicion ? id : null;

    this.guardando = false;
    this.comunaSeleccionada = '';
    this.talleres = [];
    this.cargandoTalleres = false;
    this.formulario = this.formularioVacio();

    this.cargarVehiculos();
    this.cargarUsuarios();

    if (this.comunas.length === 0) {
      this.cargarComunas();
    }

    if (this.modoEdicion && this.mantencionId !== null) {
      this.cargarMantencion(this.mantencionId);
    }

    this.cdr.markForCheck();
  }

  async cargarComunas(): Promise<void> {
    this.cargandoComunas = true;
    this.cdr.markForCheck();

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
      await this.mostrarAlerta(
        'Error',
        'No se pudieron cargar las comunas de Chile.'
      );
    } finally {
      this.cargandoComunas = false;
      this.cdr.markForCheck();
    }
  }

  onComunaChange(mantenerTaller = false): void {
    if (!mantenerTaller) {
      this.formulario.taller = '';
    }

    this.formulario.comuna = this.comunaSeleccionada;
    this.talleres = [];

    if (!this.comunaSeleccionada) {
      this.cdr.markForCheck();
      return;
    }

    this.cargandoTalleres = true;
    this.cdr.markForCheck();

    this.talleresService.buscarPorComuna(this.comunaSeleccionada).subscribe({
      next: (respuesta) => {
        this.talleres = respuesta?.talleres ?? [];
        this.cargandoTalleres = false;
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error al buscar talleres:', err);
        this.cargandoTalleres = false;
        this.cdr.markForCheck();

        this.mostrarAlerta(
          'Error',
          err?.error?.mensaje ||
            'No se pudieron cargar los talleres de la comuna seleccionada.'
        );
      }
    });
  }

  private cargarMantencion(id: number): void {
    this.mantencionesService.obtener(id).subscribe({
      next: (m: any) => {
        this.formulario = {
          vehiculo: m.vehiculo,
          comuna: m.comuna ?? '',
          taller: m.taller ?? '',
          usuario_responsable: m.usuario_responsable,
          tipo_mantencion: m.tipo_mantencion,
          fecha_programada: m.fecha_programada,
          fecha_realizada: m.fecha_realizada ?? '',
          estado: m.estado,
          km_actual: m.km_actual,
          observaciones: m.observaciones ?? '',
          costo_total: Number(m.costo_total) || 0
        };

        if (this.formulario.comuna) {
          this.comunaSeleccionada = this.formulario.comuna;
          this.onComunaChange(true);
        }

        this.cdr.markForCheck();
      },
      error: async (error) => {
        console.error('Error al cargar la mantención:', error);

        await this.mostrarAlerta(
          'Error',
          'No se pudo cargar la mantención que quieres editar.'
        );

        this.router.navigate(['/mantenciones']);
      }
    });
  }

  cargarVehiculos(): void {
    this.cargandoVehiculos = true;

    this.vehiculosService.listar().subscribe({
      next: (datos) => {
        this.vehiculos = Array.isArray(datos) ? datos : [];
        this.cargandoVehiculos = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.cargandoVehiculos = false;
        console.error('Error al cargar vehículos:', error);
        this.cdr.markForCheck();

        this.mostrarAlerta(
          'Error',
          'No se pudieron cargar los vehículos. Verifica la conexión con la API.'
        );
      }
    });
  }

  cargarUsuarios(): void {
    this.cargandoUsuarios = true;

    this.http.get<any>(this.usuariosUrl).subscribe({
      next: (respuesta) => {
        this.usuarios = Array.isArray(respuesta)
          ? respuesta
          : respuesta?.results ?? [];

        this.cargandoUsuarios = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.cargandoUsuarios = false;
        console.error('Error al cargar usuarios:', error);
        this.cdr.markForCheck();

        this.mostrarAlerta(
          'Error',
          'No se pudieron cargar los responsables. Verifica el endpoint de usuarios y sus permisos.'
        );
      }
    });
  }

  async guardar(): Promise<void> {
    const km = Number(this.formulario.km_actual);
    const costo = Number(this.formulario.costo_total);

    if (
      !this.formulario.vehiculo ||
      !this.formulario.taller ||
      !this.formulario.usuario_responsable ||
      !this.formulario.fecha_programada ||
      !Number.isFinite(km) ||
      km < 0 ||
      !Number.isFinite(costo) ||
      costo < 0
    ) {
      await this.mostrarAlerta(
        'Datos incompletos',
        'Completa el vehículo, taller, responsable, fecha programada y valores numéricos válidos.'
      );
      return;
    }

    this.guardando = true;

    const datos = {
      vehiculo: Number(this.formulario.vehiculo),
      comuna: this.comunaSeleccionada,
      taller: this.formulario.taller,
      usuario_responsable: Number(
        this.formulario.usuario_responsable
      ),
      tipo_mantencion: this.formulario.tipo_mantencion,
      fecha_programada: this.formulario.fecha_programada,
      fecha_realizada: this.formulario.fecha_realizada || null,
      estado: this.formulario.estado,
      km_actual: km,
      observaciones: this.formulario.observaciones,
      costo_total: costo
    };

    const editando = this.modoEdicion && this.mantencionId !== null;

    const peticion = editando
      ? this.mantencionesService.actualizar(this.mantencionId as number, datos)
      : this.mantencionesService.crear(datos);

    peticion.subscribe({
      next: async () => {
        this.guardando = false;
        this.comunaSeleccionada = '';
        this.talleres = [];
        this.formulario = this.formularioVacio();
        this.cdr.markForCheck();

        await this.mostrarAlerta(
          editando ? 'Mantención actualizada' : 'Mantención registrada',
          editando
            ? 'Los cambios se guardaron correctamente.'
            : 'La mantención se guardó correctamente.'
        );

        this.router.navigate(['/mantenciones']);
      },
      error: async (error) => {
        this.guardando = false;
        this.cdr.markForCheck();
        console.error('Error al guardar mantención:', error);

        const mensaje =
          error?.error?.detail ||
          error?.error?.mensaje ||
          this.formatearErrores(error?.error) ||
          'No se pudo guardar la mantención. Verifica los datos y tus permisos.';

        await this.mostrarAlerta('Error', mensaje);
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/mantenciones']);
  }

  private formatearErrores(error: any): string {
    if (!error || typeof error !== 'object') {
      return '';
    }

    return Object.entries(error)
      .map(([campo, mensajes]) => {
        const detalle = Array.isArray(mensajes)
          ? mensajes.join(', ')
          : String(mensajes);

        return `${campo}: ${detalle}`;
      })
      .join('\n');
  }

  private async mostrarAlerta(
    titulo: string,
    mensaje: string
  ): Promise<void> {
    const alerta = await this.alertController.create({
      header: titulo,
      message: mensaje,
      buttons: ['Aceptar']
    });

    await alerta.present();
  }
}