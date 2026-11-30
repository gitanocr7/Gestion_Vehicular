import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subscription, timer, of } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';
import { VehiculosService, Vehiculo } from '../../services/vehiculos.service';

@Component({
  selector: 'app-index',
  templateUrl: './index.page.html',
  styleUrls: ['./index.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    SiteNavComponent
  ]
})
export class IndexPage implements OnInit, OnDestroy {
  completados = 0;
  enMantencion = 0;
  fueraDeServicio = 0;

  private pollingSub?: Subscription;

  constructor(
    private vehiculosService: VehiculosService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.iniciarActualizacionTiempoReal();
  }

  ionViewWillEnter(): void {
    this.iniciarActualizacionTiempoReal();
  }

  ionViewWillLeave(): void {
    this.detenerActualizacion();
  }

  ngOnDestroy(): void {
    this.detenerActualizacion();
  }

  private iniciarActualizacionTiempoReal(): void {
    this.detenerActualizacion();

    this.pollingSub = timer(0, 3000)
      .pipe(
        switchMap(() =>
          this.vehiculosService.listar({}).pipe(
            catchError((err) => {
              console.error('Error al cargar resumen de vehículos:', err);
              return of([] as Vehiculo[]);
            })
          )
        )
      )
      .subscribe((vehiculos: Vehiculo[]) => {
        this.calcularContadores(vehiculos);
      });
  }

  private detenerActualizacion(): void {
    if (this.pollingSub) {
      this.pollingSub.unsubscribe();
      this.pollingSub = undefined;
    }
  }

  private calcularContadores(vehiculos: Vehiculo[]): void {
    const normalizar = (valor: string): string =>
      (valor || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();

    this.completados = vehiculos.filter((v) => {
      const estado = normalizar(v.estado_operativo);
      return estado.includes('completad') || estado.includes('dispon');
    }).length;

    this.enMantencion = vehiculos.filter((v) =>
      normalizar(v.estado_operativo).includes('mantenci')
    ).length;

    this.fueraDeServicio = vehiculos.filter((v) =>
      normalizar(v.estado_operativo).includes('fuera')
    ).length;

    this.cdr.detectChanges();
  }
}