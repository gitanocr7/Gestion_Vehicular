
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonIcon, IonHeader, IonTitle, IonToolbar, IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, } from '@ionic/angular';
import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';

@Component({
  selector: 'app-materiales',
  templateUrl: './materiales.page.html',
  styleUrls: ['./materiales.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonLabel,
    IonIcon,
    SiteNavComponent,
    IonHeader,
    IonItem,
    IonTitle,
    IonToolbar,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    CommonModule,
    FormsModule
  ]
})
export class MaterialesPage implements OnInit {

  terminoBusqueda: string = '';
  filtroActivo: string = 'Todos';

  materiales = [
    {
      id: 'MAT-001',
      nombre: 'Aceite de motor 5W-30',
      descripcion: 'Lubricante sintético para mantenimiento de motores.',
      proveedor: 'PROV-001',
      unidad: 'Litros',
      stock: 45,
      costo: '$8.500',
      estado: 'Disponible',
      imagen: 'https://media.falabella.com/falabellaCL/151103161_01/w%3D1500%2Ch%3D1500%2Cfit%3Dcover'
    },
    {
      id: 'MAT-002',
      nombre: 'Filtro de aceite',
      descripcion: 'Filtro para sistemas de lubricación de vehículos.',
      proveedor: 'PROV-002',
      unidad: 'Unidades',
      stock: 3,
      costo: '$4.990',
      estado: 'Stock bajo',
      imagen: 'https://f.fcdn.app/imgs/0b275c/www.familcar.com/famiuy/10ed/original/catalogo/CN110007I.MA_CN110007I.MA_1/1500-1500/filtro-de-aceite-filtro-de-aceite.jpg'
    },
    {
      id: 'MAT-003',
      nombre: 'Pastillas de freno',
      descripcion: 'Repuesto para el sistema de frenado de vehículos.',
      proveedor: 'PROV-003',
      unidad: 'Juegos',
      stock: 0,
      costo: '$18.000',
      estado: 'Sin stock',
      imagen: 'https://repuestosfarina.cl/wp-content/uploads/3865053-K.jpg'
    }
  ];

  constructor() { }

  ngOnInit() {
  }

  get materialesFiltrados() {

    let resultado = this.materiales;

    if (this.filtroActivo !== 'Todos') {
      resultado = resultado.filter(
        material => material.estado === this.filtroActivo
      );
    }

    const busqueda = this.terminoBusqueda.trim().toLowerCase();

    if (busqueda) {
      resultado = resultado.filter(material =>
        material.nombre.toLowerCase().includes(busqueda) ||
        material.id.toLowerCase().includes(busqueda) ||
        material.proveedor.toLowerCase().includes(busqueda)
      );
    }

    return resultado;
  }

  cambiarFiltro(filtro: string) {
    this.filtroActivo = filtro;
  }

  limpiarFiltros() {
    this.terminoBusqueda = '';
    this.filtroActivo = 'Todos';
  }

}
