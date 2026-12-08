from rest_framework import permissions

from .models import Usuario

ROLES_ADMIN = ('admin', 'administrador')
ROLES_MECANICO = ('mecanico', 'mecánico')


def es_admin(usuario):
    """True si el usuario autenticado tiene rol de administrador."""
    if not isinstance(usuario, Usuario):
        return False

    try:
        return usuario.rol.nombre_rol.strip().lower() in ROLES_ADMIN
    except (AttributeError, TypeError):
        return False


def es_mecanico(usuario):
    """True si el usuario autenticado tiene rol de mecánico."""
    if not isinstance(usuario, Usuario):
        return False

    try:
        rol = usuario.rol.nombre_rol.strip().lower()
        return rol in ROLES_MECANICO or 'mecanic' in rol
    except (AttributeError, TypeError):
        return False


class EsAdminOReadonly(permissions.BasePermission):
    """
    Lectura: cualquier usuario autenticado.
    Crear, editar y eliminar: solo administradores.
    """

    def has_permission(self, request, view):
        if not isinstance(request.user, Usuario):
            return False

        if request.method in permissions.SAFE_METHODS:
            return True

        return es_admin(request.user)


class EsAdminOMecanico(permissions.BasePermission):
    """
    Lectura: cualquier usuario autenticado.
    Crear, editar y eliminar: administradores o mecánicos.
    """

    def has_permission(self, request, view):
        if not isinstance(request.user, Usuario):
            return False

        if request.method in permissions.SAFE_METHODS:
            return True

        return es_admin(request.user) or es_mecanico(request.user)


class SoloAdmin(permissions.BasePermission):
    """Solo administradores, para cualquier operación."""

    def has_permission(self, request, view):
        return es_admin(request.user)


class LecturaPublicaEscrituraAdmin(permissions.BasePermission):
    """
    Lectura: cualquiera, incluso sin iniciar sesión.
    Crear, editar y eliminar: solo administradores.
    """

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True

        return es_admin(request.user)