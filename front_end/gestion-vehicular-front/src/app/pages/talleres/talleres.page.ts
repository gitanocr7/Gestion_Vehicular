import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  IonContent,
  IonIcon,
  IonSearchbar,
  IonSpinner,
  IonButton,
  IonSelect,
  IonSelectOption,
  IonBadge,
  IonItem,
  IonInput
} from '@ionic/angular';

import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';
import { AuthService } from '../../services/auth.service';
import {
  MantencionesService,
  Mantencion
} from '../../services/mantenciones.service';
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

export interface ItemDetalleUso {
  nombre: string;
  cantidad: number;
  unidad: string;
  costo_unitario: number;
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
    IonSelectOption,
    IonBadge,
    IonItem,
    IonInput
  ]
})
export class TalleresPage implements OnInit {

  talleres: Taller[] = [];
  mantencionesConTaller: any[] = [];

  esMecanico = false;
  cargando = false;
  cargandoComunas = false;
  cargandoVehiculosTaller = false;

  errorMessage = '';
  terminoBusqueda = '';
  comunaSeleccionada = '';

  comunas: string[] = [];

  readonly materialesOpciones: string[] = [
    'Pastillas de freno',
    'Discos de freno',
    'Filtro de aceite',
    'Filtro de aire',
    'Correa de distribución',
    'Bujías',
    'Batería 12V'
  ];

  readonly insumosOpciones: string[] = [
    'Aceite motor 15W-40',
    'Líquido de frenos',
    'Refrigerante / anticongelante',
    'Grasa multipropósito',
    'Limpia contactos eléctrico',
    'Silicona automotriz',
    'Agua destilada'
  ];

  readonly unidadesOpciones: string[] = [
    'Litros',
    'Unidad',
    'Voltios',
    'Pulgadas'
  ];

  // Estado del cuadro de formulario separado exclusivo del rol Mecánico
  itemSeleccionadoDetalle: any = null;
  mostrarFormularioDetalles = false;
  modoEdicion = false;
  mensajeGuardado = '';
  guardandoDetalle = false;
  errorDetalle = '';

  // Estado del modal de solo lectura (visible para cualquier usuario/cliente con detalle)
  itemVerDetalle: any = null;
  mostrarVerDetalles = false;

  // Materiales (vacíos por defecto)
  materialNombre = '';
  materialCantidad: number | null = null;
  materialUnidad = '';
  materialCostoUnitario: number | null = null;
  materialesAgregados: ItemDetalleUso[] = [];

  // Insumos (vacíos por defecto)
  insumoNombre = '';
  insumoCantidad: number | null = null;
  insumoUnidad = '';
  insumoCostoUnitario: number | null = null;
  insumosAgregados: ItemDetalleUso[] = [];

  // Mano de obra y valor total (vacíos por defecto + auto-calculado + editable a mano)
  horasTrabajadas: number | null = null;
  valorManoObra: number | null = null;
  valorTotal: number | null = null;
  valorTotalEditadoManual = false;

  constructor(
    private authService: AuthService,
    private mantencionService: MantencionesService,
    private talleresService: TalleresService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.verificarRolMecanico();
    this.cargarComunas();
    this.cargarVehiculosConTaller();
  }

  ionViewWillEnter(): void {
    this.verificarRolMecanico();
    this.cargarVehiculosConTaller();
  }

  verificarRolMecanico(): void {
    let rolRaw = '';
    try {
      rolRaw = this.authService?.getRole?.() || '';
    } catch {
      rolRaw = '';
    }

    if (!rolRaw) {
      try {
        const rawUser =
          localStorage.getItem('usuario') ||
          localStorage.getItem('user') ||
          localStorage.getItem('sesion_usuario');
        const usuario = rawUser ? JSON.parse(rawUser) : null;
        rolRaw = String(
          usuario?.rol ?? usuario?.perfil?.rol ?? localStorage.getItem('rol') ?? ''
        );
      } catch {
        rolRaw = '';
      }
    }

    const rol = this.normalizar(rolRaw);
    this.esMecanico = rol === 'mecanico' || rol.includes('mecanic');

    if (!this.esMecanico) {
      this.cerrarFormularioDetalles();
    }

    this.cdr.markForCheck();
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
      this.cdr.detectChanges();
    }
  }

  cargarTalleres(): void {
    if (!this.comunaSeleccionada) {
      this.talleres = [];
      this.errorMessage = 'Selecciona una comuna para buscar talleres.';
      this.cdr.detectChanges();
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
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error al buscar talleres:', err);
          this.cargando = false;
          this.errorMessage =
            err?.error?.mensaje ||
            'No se pudieron cargar los talleres. Inténtalo nuevamente.';
          this.cdr.detectChanges();
        }
      });
  }

  cargarVehiculosConTaller(): void {
    this.cargandoVehiculosTaller = true;

    this.mantencionService.getMantenciones().subscribe({
      next: (data: any[]) => {
        const lista = Array.isArray(data) ? data : [];
        this.mantencionesConTaller = lista.filter(
          (m) =>
            Boolean(m?.taller && String(m.taller).trim()) ||
            Boolean(m?.comuna && String(m.comuna).trim())
        );
        this.cargandoVehiculosTaller = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar vehículos con taller:', err);
        this.mantencionesConTaller = [];
        this.cargandoVehiculosTaller = false;
        this.cdr.detectChanges();
      }
    });
  }

  get vehiculosTallerFiltrados(): any[] {
    let base = [...this.mantencionesConTaller];

    if (this.comunaSeleccionada) {
      const comunaNormalizada = this.normalizar(this.comunaSeleccionada);
      base = base.filter(
        (m) => this.normalizar(m?.comuna) === comunaNormalizada
      );
    }

    const busqueda = this.normalizar(this.terminoBusqueda);
    if (!busqueda) {
      return base;
    }

    return base.filter((m) =>
      [
        m?.vehiculo_patente,
        m?.vehiculo_marca,
        m?.vehiculo_modelo,
        m?.taller,
        m?.comuna,
        m?.tipo_mantencion,
        m?.estado
      ]
        .map((campo) => this.normalizar(campo))
        .some((texto) => texto.includes(busqueda))
    );
  }

  abrirFormularioDetalles(item: any, editar = false): void {
    if (!this.esMecanico) {
      return;
    }

    this.modoEdicion = editar;
    this.itemSeleccionadoDetalle = item;
    this.mostrarFormularioDetalles = true;
    this.mensajeGuardado = '';
    this.errorDetalle = '';

    // Limpia solo los inputs de nuevo ítem, conservando lo ya guardado
    this.materialNombre = '';
    this.materialCantidad = null;
    this.materialUnidad = '';
    this.materialCostoUnitario = null;

    this.insumoNombre = '';
    this.insumoCantidad = null;
    this.insumoUnidad = '';
    this.insumoCostoUnitario = null;

    // Clona las listas guardadas para editarlas sin mutar la tarjeta antes de guardar
    this.materialesAgregados = Array.isArray(item?.materiales)
      ? item.materiales.map((m: any) => ({ ...m }))
      : [];
    this.insumosAgregados = Array.isArray(item?.insumos)
      ? item.insumos.map((i: any) => ({ ...i }))
      : [];

    this.horasTrabajadas =
      item?.horas_trabajadas !== undefined && item?.horas_trabajadas !== null
        ? Number(item.horas_trabajadas)
        : null;

    this.valorManoObra =
      item?.valor_mano_obra !== undefined && item?.valor_mano_obra !== null
        ? Number(item.valor_mano_obra)
        : null;

    const totalGuardado = item?.valor_total ?? item?.costo_total;
    if (totalGuardado !== undefined && totalGuardado !== null && Number(totalGuardado) > 0) {
      this.valorTotal = Number(totalGuardado);
      this.valorTotalEditadoManual = true;
    } else {
      this.valorTotalEditadoManual = false;
      const suma = this.calcularSumaBaseTotal();
      this.valorTotal = suma > 0 ? suma : null;
    }

    this.cdr.detectChanges();
  }

  cerrarFormularioDetalles(): void {
    this.mostrarFormularioDetalles = false;
    this.modoEdicion = false;
    this.itemSeleccionadoDetalle = null;
    this.mensajeGuardado = '';
    this.errorDetalle = '';
    this.cdr.detectChanges();
  }

  abrirVerDetalles(item: any): void {
    this.itemVerDetalle = item;
    this.mostrarVerDetalles = true;
    this.cdr.detectChanges();
  }

  cerrarVerDetalles(): void {
    this.mostrarVerDetalles = false;
    this.itemVerDetalle = null;
    this.cdr.detectChanges();
  }

  tieneDetalle(item: any): boolean {
    if (!item) {
      return false;
    }
    const tieneMateriales = Array.isArray(item.materiales) && item.materiales.length > 0;
    const tieneInsumos = Array.isArray(item.insumos) && item.insumos.length > 0;
    const tieneHoras = Number(item.horas_trabajadas) > 0;
    const tieneManoObra = Number(item.valor_mano_obra) > 0;
    const tieneTotal = Number(item.valor_total) > 0;

    return tieneMateriales || tieneInsumos || tieneHoras || tieneManoObra || tieneTotal;
  }

  tieneDetalleRegistrado(item: any): boolean {
    return this.tieneDetalle(item);
  }

  estaCompletada(item: any): boolean {
    const estado = this.normalizar(item?.estado || '');
    return (
      estado.includes('completad') ||
      estado.includes('finalizad') ||
      estado.includes('realizad')
    );
  }

  marcarComoCompletado(item: any): void {
    if (!this.esMecanico || !item?.id) {
      return;
    }

    // Nota: si tu modelo Mantencion en Django usa choices para 'estado'
    // (ej. 'Completada' o 'Realizada'), usa exactamente ese valor aquí.
    const payload: Partial<Mantencion> = {
      estado: 'Completada'
    };

    this.mantencionService.actualizar(item.id, payload).subscribe({
      next: (res: any) => {
        item.estado = res?.estado || 'Completada';
        item.vehiculo_estado = 'Completado';
        this.cargarVehiculosConTaller();
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error('Error al marcar como completado:', err);
      }
    });
  }

  agregarMaterial(): void {
    if (!this.esMecanico) {
      return;
    }

    const nombre = this.materialNombre.trim();
    const cantidad = Number(this.materialCantidad);
    const costoUnitario = Number(this.materialCostoUnitario) || 0;

    if (!nombre || cantidad <= 0) {
      return;
    }

    this.materialesAgregados.push({
      nombre,
      cantidad,
      unidad: this.materialUnidad.trim() || 'Unidad',
      costo_unitario: costoUnitario
    });

    this.materialNombre = '';
    this.materialCantidad = null;
    this.materialUnidad = '';
    this.materialCostoUnitario = null;
    this.recalcularValorTotal();
  }

  quitarMaterial(index: number): void {
    if (!this.esMecanico) {
      return;
    }

    this.materialesAgregados.splice(index, 1);
    this.recalcularValorTotal();
  }

  agregarInsumo(): void {
    if (!this.esMecanico) {
      return;
    }

    const nombre = this.insumoNombre.trim();
    const cantidad = Number(this.insumoCantidad);
    const costoUnitario = Number(this.insumoCostoUnitario) || 0;

    if (!nombre || cantidad <= 0) {
      return;
    }

    this.insumosAgregados.push({
      nombre,
      cantidad,
      unidad: this.insumoUnidad.trim() || 'Litros',
      costo_unitario: costoUnitario
    });

    this.insumoNombre = '';
    this.insumoCantidad = null;
    this.insumoUnidad = '';
    this.insumoCostoUnitario = null;
    this.recalcularValorTotal();
  }

  quitarInsumo(index: number): void {
    if (!this.esMecanico) {
      return;
    }

    this.insumosAgregados.splice(index, 1);
    this.recalcularValorTotal();
  }

  private calcularSumaBaseTotal(): number {
    const totalMateriales = this.materialesAgregados.reduce(
      (acc, m) => acc + (Number(m.cantidad) || 0) * (Number(m.costo_unitario) || 0),
      0
    );
    const totalInsumos = this.insumosAgregados.reduce(
      (acc, i) => acc + (Number(i.cantidad) || 0) * (Number(i.costo_unitario) || 0),
      0
    );
    return totalMateriales + totalInsumos + (Number(this.valorManoObra) || 0);
  }

  recalcularValorTotal(forzar = false): void {
    if (this.valorTotalEditadoManual && !forzar) {
      this.cdr.detectChanges();
      return;
    }
    if (forzar) {
      this.valorTotalEditadoManual = false;
    }
    const suma = this.calcularSumaBaseTotal();
    this.valorTotal = suma > 0 ? suma : null;
    this.cdr.detectChanges();
  }

  onValorTotalManual(valor: any): void {
    this.valorTotalEditadoManual = true;
    const num = Number(valor);
    this.valorTotal = valor === '' || valor === null || valor === undefined ? null : (isNaN(num) ? null : num);
    this.cdr.detectChanges();
  }

  guardarDetalle(): void {
    if (!this.esMecanico || !this.itemSeleccionadoDetalle || this.guardandoDetalle) {
      return;
    }

    const actual = this.itemSeleccionadoDetalle;

    // Conserva los valores guardados si el campo quedó vacío/sin cambios
    const horasFinal =
      this.horasTrabajadas !== null && this.horasTrabajadas !== undefined
        ? Number(this.horasTrabajadas)
        : Number(actual.horas_trabajadas || 0);

    const manoObraFinal =
      this.valorManoObra !== null && this.valorManoObra !== undefined
        ? Number(this.valorManoObra)
        : Number(actual.valor_mano_obra || 0);

    const totalFinal =
      this.valorTotal !== null && this.valorTotal !== undefined
        ? Number(this.valorTotal)
        : Number(actual.valor_total ?? actual.costo_total ?? 0);

    // PATCH solo con los campos de detalle (sin tocar estado, taller, vehículo, etc.)
    const payload: Partial<Mantencion> & Record<string, any> = {
      materiales: this.materialesAgregados,
      insumos: this.insumosAgregados,
      horas_trabajadas: horasFinal,
      valor_mano_obra: manoObraFinal,
      valor_total: totalFinal,
      costo_total: totalFinal
    };

    this.guardandoDetalle = true;
    this.errorDetalle = '';
    this.mensajeGuardado = '';

    this.mantencionService
      .actualizar(actual.id, payload)
      .subscribe({
        next: (res: any) => {
          Object.assign(
            this.itemSeleccionadoDetalle,
            payload,
            res && typeof res === 'object' ? res : {}
          );
          this.guardandoDetalle = false;
          this.mensajeGuardado = this.modoEdicion
            ? `Cambios actualizados para ${actual.vehiculo_patente || 'el vehículo'}.`
            : `Detalle guardado para ${actual.vehiculo_patente || 'el vehículo'}.`;
          this.cargarVehiculosConTaller();
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error('Error al actualizar detalle en BD:', err);
          this.guardandoDetalle = false;
          this.errorDetalle =
            err?.error?.detail ||
            err?.error?.mensaje ||
            'No se pudo actualizar el detalle en la base de datos.';
          this.cdr.detectChanges();
        }
      });
  }

  colorEstado(estado: string): string {
    const normalizado = this.normalizar(estado || '');

    if (
      normalizado.includes('realizada') ||
      normalizado.includes('completada') ||
      normalizado.includes('finalizada')
    ) {
      return 'success';
    }

    if (
      normalizado.includes('pendiente') ||
      normalizado.includes('programada')
    ) {
      return 'warning';
    }

    if (
      normalizado.includes('proceso') ||
      normalizado.includes('curso')
    ) {
      return 'primary';
    }

    if (normalizado.includes('cancelada')) {
      return 'danger';
    }

    return 'medium';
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