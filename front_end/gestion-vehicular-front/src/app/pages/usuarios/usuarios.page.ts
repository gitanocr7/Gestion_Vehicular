import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

import {
  IonContent,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonSpinner,
  IonBadge,
  IonInput,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonToggle
} from '@ionic/angular';

import {
  UsuariosService,
  Usuario,
  Rol,
  UsuarioCrear
} from '../../services/usuarios.service';

import { SiteNavComponent } from '../../shared/site-nav/site-nav.component';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  templateUrl: './usuarios.page.html',
  styleUrls: ['./usuarios.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    SiteNavComponent,
    IonContent,
    IonButton,
    IonIcon,
    IonSearchbar,
    IonSpinner,
    IonBadge,
    IonInput,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonToggle
  ]
})
export class UsuariosPage implements OnInit {

  usuarios: Usuario[] = [];
  usuariosFiltrados: Usuario[] = [];
  roles: Rol[] = [];

  cargando = false;
  guardando = false;

  busqueda = '';

  mostrarFormulario = false;
  modoEdicion = false;

  usuarioId: number | null = null;

  formulario: UsuarioCrear = this.formularioVacio();

  mensaje = '';
  tipoMensaje: 'success' | 'danger' = 'success';

  mostrarAlerta = false;

  get totalActivos(): number {
    return this.usuarios.filter(usuario => usuario.estado).length;
  }

  get totalInactivos(): number {
    return this.usuarios.filter(usuario => !usuario.estado).length;
  }

  constructor(
    private usuariosService: UsuariosService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  formularioVacio(): UsuarioCrear {
    return {
      nombre: '',
      rut: '',
      correo: '',
      password: '',
      telefono: '',
      rol: 0,
      estado: true
    };
  }

  cargarDatos(): void {
    this.cargando = true;

    this.usuariosService.listarRoles().subscribe({
      next: roles => {
        this.roles = roles;
        this.cargarUsuarios();
      },
      error: error => {
        console.error('Error al cargar roles:', error);
        this.mostrarMensaje('No se pudieron cargar los roles.', 'danger');
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  cargarUsuarios(): void {
    this.usuariosService.listar().subscribe({
      next: usuarios => {
        this.usuarios = usuarios;
        this.filtrarUsuarios();
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Error al cargar usuarios:', error);
        this.mostrarMensaje('No se pudieron cargar los usuarios.', 'danger');
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  filtrarUsuarios(): void {
    const termino = this.busqueda.trim().toLowerCase();

    this.usuariosFiltrados = this.usuarios.filter(usuario =>
      usuario.nombre.toLowerCase().includes(termino) ||
      usuario.rut.toLowerCase().includes(termino) ||
      usuario.correo.toLowerCase().includes(termino)
    );
  }

  abrirCrear(): void {
    this.modoEdicion = false;
    this.usuarioId = null;
    this.formulario = this.formularioVacio();
    this.mostrarFormulario = true;
  }

  abrirEditar(usuario: Usuario): void {
    this.modoEdicion = true;
    this.usuarioId = usuario.id;

    this.formulario = {
      nombre: usuario.nombre,
      rut: usuario.rut,
      correo: usuario.correo,
      password: '',
      telefono: usuario.telefono || '',
      rol: usuario.rol,
      estado: usuario.estado
    };

    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.formulario = this.formularioVacio();
    this.usuarioId = null;
  }

  guardarUsuario(): void {
    if (
      !this.formulario.nombre.trim() ||
      !this.formulario.rut.trim() ||
      !this.formulario.correo.trim() ||
      !this.formulario.rol
    ) {
      this.mostrarMensaje('Completa todos los campos obligatorios.', 'danger');
      return;
    }

    if (!this.modoEdicion && !this.formulario.password.trim()) {
      this.mostrarMensaje(
        'La contraseña es obligatoria al crear un usuario.',
        'danger'
      );
      return;
    }

    this.guardando = true;

    const datos: UsuarioCrear = {
      ...this.formulario,
      nombre: this.formulario.nombre.trim(),
      rut: this.formulario.rut.trim(),
      correo: this.formulario.correo.trim(),
      telefono: this.formulario.telefono?.trim() || null
    };

    if (this.modoEdicion && !datos.password.trim()) {
      delete (datos as Partial<UsuarioCrear>).password;
    }

    const peticion = this.modoEdicion && this.usuarioId
      ? this.usuariosService.actualizar(this.usuarioId, datos)
      : this.usuariosService.crear(datos);

    peticion.subscribe({
      next: () => {
        this.mostrarMensaje(
          this.modoEdicion
            ? 'Usuario actualizado correctamente.'
            : 'Usuario creado correctamente.',
          'success'
        );

        this.cerrarFormulario();
        this.cargarUsuarios();
        this.guardando = false;
      },
      error: error => {
        console.error('Error al guardar usuario:', error);

        this.mostrarMensaje(
          error.error?.rut
            ? 'El RUT ya está registrado.'
            : error.error?.correo
              ? 'El correo ya está registrado.'
              : 'No se pudo guardar el usuario. Revisa los datos.',
          'danger'
        );

        this.guardando = false;
        this.cdr.detectChanges();
      }
    });
  }

  confirmarEliminar(usuario: Usuario): void {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar al usuario ${usuario.nombre}?`
    );

    if (!confirmar) {
      return;
    }

    this.usuariosService.eliminar(usuario.id).subscribe({
      next: () => {
        this.mostrarMensaje(
          'Usuario eliminado correctamente.',
          'success'
        );
        this.cargarUsuarios();
      },
      error: error => {
        console.error('Error al eliminar usuario:', error);
        this.mostrarMensaje(
          'No se pudo eliminar el usuario.',
          'danger'
        );
      }
    });
  }

  obtenerNombreRol(idRol: number): string {
    return this.roles.find(rol => rol.id === idRol)?.nombre_rol || 'Sin rol';
  }

  mostrarMensaje(
    mensaje: string,
    tipo: 'success' | 'danger'
  ): void {
    this.mensaje = mensaje;
    this.tipoMensaje = tipo;
    this.mostrarAlerta = true;
    this.cdr.detectChanges();
  }

}