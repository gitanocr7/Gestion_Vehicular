import hmac

from django.contrib.auth.hashers import (
    check_password,
    identify_hasher,
    make_password,
)
from django.db.models import Q
from django.core import signing

from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import (
    Rol,
    Usuario,
    TipoVehiculo,
    Vehiculo,
    Proveedor,
    Material,
    Personal,
    Mantencion,
    CostoMantencion,
    DetalleMantencion,
    MantencionPersonal,
    PuntoInteres,
)

from .serializers import (
    RolSerializer,
    UsuarioSerializer,
    RegistroSerializer,
    TipoVehiculoSerializer,
    VehiculoSerializer,
    ProveedorSerializer,
    MaterialSerializer,
    PersonalSerializer,
    MantencionSerializer,
    CostoMantencionSerializer,
    DetalleMantencionSerializer,
    MantencionPersonalSerializer,
    PuntoInteresSerializer,
)

from .permissions import (
    EsAdminOReadonly,
    SoloAdmin,
    LecturaPublicaEscrituraAdmin,
    es_admin,
)
from .authentication import UsuarioTokenAuthentication


def _esta_hasheada(valor):
    """Indica si el valor guardado ya es un hash de Django."""
    try:
        identify_hasher(valor)
        return True
    except ValueError:
        return False


class RolViewSet(viewsets.ModelViewSet):
    queryset = Rol.objects.all()
    serializer_class = RolSerializer
    permission_classes = [EsAdminOReadonly]


class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.all()
    serializer_class = UsuarioSerializer
    permission_classes = [SoloAdmin]


class TipoVehiculoViewSet(viewsets.ModelViewSet):
    queryset = TipoVehiculo.objects.all()
    serializer_class = TipoVehiculoSerializer
    permission_classes = [LecturaPublicaEscrituraAdmin]


class VehiculoViewSet(viewsets.ModelViewSet):
    serializer_class = VehiculoSerializer
    permission_classes = [LecturaPublicaEscrituraAdmin]

    def get_queryset(self):
        queryset = (
            Vehiculo.objects
            .select_related('tipo_vehiculo')
            .all()
            .order_by('patente')
        )

        search = self.request.query_params.get('search')
        estado = self.request.query_params.get('estado')

        if search:
            queryset = queryset.filter(
                Q(patente__icontains=search)
                | Q(marca__icontains=search)
                | Q(modelo__icontains=search)
            )

        if estado:
            queryset = queryset.filter(
                estado_operativo__iexact=estado
            )

        return queryset


class ProveedorViewSet(viewsets.ModelViewSet):
    queryset = Proveedor.objects.all()
    serializer_class = ProveedorSerializer
    permission_classes = [EsAdminOReadonly]


class MaterialViewSet(viewsets.ModelViewSet):
    queryset = Material.objects.all()
    serializer_class = MaterialSerializer
    permission_classes = [EsAdminOReadonly]


class PersonalViewSet(viewsets.ModelViewSet):
    queryset = Personal.objects.all()
    serializer_class = PersonalSerializer
    permission_classes = [EsAdminOReadonly]


class MantencionViewSet(viewsets.ModelViewSet):
    """
    Solo usuarios autenticados pueden consultar mantenciones.
    Solo administradores pueden crear, editar y eliminar.
    Permite filtrar mediante ?vehiculo=<id>.
    """

    serializer_class = MantencionSerializer
    permission_classes = [EsAdminOReadonly]

    def get_queryset(self):
        queryset = (
            Mantencion.objects
            .select_related('vehiculo', 'usuario_responsable')
            .all()
            .order_by('-fecha_programada')
        )

        vehiculo_id = self.request.query_params.get('vehiculo')

        if vehiculo_id:
            queryset = queryset.filter(vehiculo_id=vehiculo_id)

        return queryset


class CostoMantencionViewSet(viewsets.ModelViewSet):
    queryset = CostoMantencion.objects.all()
    serializer_class = CostoMantencionSerializer
    permission_classes = [EsAdminOReadonly]


class DetalleMantencionViewSet(viewsets.ModelViewSet):
    queryset = DetalleMantencion.objects.all()
    serializer_class = DetalleMantencionSerializer
    permission_classes = [EsAdminOReadonly]


class MantencionPersonalViewSet(viewsets.ModelViewSet):
    queryset = MantencionPersonal.objects.all()
    serializer_class = MantencionPersonalSerializer
    permission_classes = [EsAdminOReadonly]


class PuntoInteresViewSet(viewsets.ModelViewSet):
    serializer_class = PuntoInteresSerializer
    permission_classes = [LecturaPublicaEscrituraAdmin]

    def get_queryset(self):
        queryset = PuntoInteres.objects.all().order_by('nombre')

        tipo = self.request.query_params.get('tipo')

        if tipo:
            queryset = queryset.filter(tipo=tipo)

        # Los puntos no publicados solo los puede ver un administrador.
        ver_todos = (
            self.request.query_params.get('all')
            and es_admin(self.request.user)
        )

        if not ver_todos:
            queryset = queryset.filter(publicado=True)

        return queryset


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    identificador = (
        request.data.get('identificador')
        or request.data.get('correo')
        or request.data.get('rut')
    )

    password = request.data.get('password')

    if not identificador or not password:
        return Response(
            {
                'success': False,
                'mensaje': 'Debe ingresar su identificador y contraseña.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    password = str(password)

    try:
        usuario = Usuario.objects.select_related('rol').get(
            Q(correo=identificador) | Q(rut=identificador),
            estado=True
        )
    except (Usuario.DoesNotExist, Usuario.MultipleObjectsReturned):
        return Response(
            {
                'success': False,
                'mensaje': 'Credenciales inválidas.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    clave_guardada = usuario.password or ''

    if _esta_hasheada(clave_guardada):
        # Usuario con contraseña ya protegida con hash.
        clave_correcta = check_password(password, clave_guardada)
    else:
        # Usuario antiguo con contraseña en texto plano.
        # Si coincide, se convierte a hash automáticamente.
        clave_correcta = bool(clave_guardada) and hmac.compare_digest(
            clave_guardada.encode('utf-8'),
            password.encode('utf-8')
        )

        if clave_correcta:
            usuario.password = make_password(password)
            usuario.save(update_fields=['password'])

    if not clave_correcta:
        return Response(
            {
                'success': False,
                'mensaje': 'Credenciales inválidas.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    token = signing.dumps(
        {'usuario_id': usuario.id},
        salt=UsuarioTokenAuthentication.TOKEN_SALT
    )

    return Response(
        {
            'success': True,
            'mensaje': 'Login exitoso.',
            'id': usuario.id,
            'nombre': usuario.nombre,
            'rol': usuario.rol.nombre_rol.strip().lower(),
            'token': token
        },
        status=status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([AllowAny])
def registrar_usuario(request):
    serializer = RegistroSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()

        return Response(
            {
                'success': True,
                'mensaje': 'Usuario registrado con éxito.'
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        {
            'success': False,
            'errores': serializer.errors
        },
        status=status.HTTP_400_BAD_REQUEST
    )