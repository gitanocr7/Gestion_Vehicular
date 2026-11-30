
from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import (
    RolViewSet,
    UsuarioViewSet,
    TipoVehiculoViewSet,
    VehiculoViewSet,
    ProveedorViewSet,
    MaterialViewSet,
    PersonalViewSet,
    MantencionViewSet,
    CostoMantencionViewSet,
    DetalleMantencionViewSet,
    MantencionPersonalViewSet,
    PuntoInteresViewSet,
    buscar_talleres_ubicacion,
    buscar_talleres_comuna,
    login_view,
    registrar_usuario,
)

router = DefaultRouter()

router.register(r'roles', RolViewSet)
router.register(r'usuarios', UsuarioViewSet)
router.register(r'tipos-vehiculo', TipoVehiculoViewSet)
router.register(r'vehiculos', VehiculoViewSet, basename='vehiculo')
router.register(r'proveedores', ProveedorViewSet)
router.register(r'materiales', MaterialViewSet)
router.register(r'personal', PersonalViewSet)
router.register(r'mantenciones', MantencionViewSet, basename='mantencion')
router.register(r'costos-mantencion', CostoMantencionViewSet)
router.register(r'detalles-mantencion', DetalleMantencionViewSet)
router.register(r'mantencion-personal', MantencionPersonalViewSet)
router.register(r'puntos-interes', PuntoInteresViewSet, basename='punto-interes')

urlpatterns = [
    path('', include(router.urls)),
    path('login/', login_view, name='login'),
    path('registro/', registrar_usuario, name='registro'),

    path(
        'talleres/buscar/ubicacion/',
        buscar_talleres_ubicacion,
        name='buscar-talleres-ubicacion'
    ),
    path(
        'talleres/buscar/comuna/',
        buscar_talleres_comuna,
        name='buscar-talleres-comuna'
    ),
]
