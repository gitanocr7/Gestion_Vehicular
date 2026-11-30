
import hmac
import requests
import hashlib

from django.conf import settings
from django.contrib.auth.hashers import (
    check_password,
    identify_hasher,
    make_password,
)
from django.db import transaction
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
    Taller,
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


GOOGLE_PLACES_URL = "https://places.googleapis.com/v1/places:searchNearby"


def _esta_hasheada(valor):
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

    def actualizar_estado_vehiculo(self, vehiculo_id):
        vehiculo = (
            Vehiculo.objects
            .select_for_update()
            .filter(id=vehiculo_id)
            .first()
        )

        if not vehiculo:
            return

        # Conservar siempre el estado Fuera de Servicio.
        if vehiculo.estado_operativo == 'Fuera de Servicio':
            return

        tiene_mantencion_activa = Mantencion.objects.filter(
            vehiculo_id=vehiculo_id,
            estado__iexact='En proceso'
        ).exists()

        nuevo_estado = (
            'Mantención'
            if tiene_mantencion_activa
            else 'Disponible'
        )

        if vehiculo.estado_operativo != nuevo_estado:
            vehiculo.estado_operativo = nuevo_estado
            vehiculo.save(update_fields=['estado_operativo'])

    @transaction.atomic
    def perform_create(self, serializer):
        mantencion = serializer.save()

        if mantencion.estado.lower() == 'en proceso':
            self.actualizar_estado_vehiculo(mantencion.vehiculo_id)

    @transaction.atomic
    def perform_update(self, serializer):
        mantencion_anterior = self.get_object()
        vehiculo_anterior_id = mantencion_anterior.vehiculo_id
        estado_anterior = mantencion_anterior.estado

        mantencion = serializer.save()
        estado_nuevo = mantencion.estado

        if (
            estado_anterior.lower() == 'en proceso'
            or estado_nuevo.lower() == 'en proceso'
            or vehiculo_anterior_id != mantencion.vehiculo_id
        ):
            self.actualizar_estado_vehiculo(vehiculo_anterior_id)

            if mantencion.vehiculo_id != vehiculo_anterior_id:
                self.actualizar_estado_vehiculo(mantencion.vehiculo_id)

    @transaction.atomic
    def perform_destroy(self, instance):
        vehiculo_id = instance.vehiculo_id
        estaba_en_proceso = instance.estado.lower() == 'en proceso'

        instance.delete()

        if estaba_en_proceso:
            self.actualizar_estado_vehiculo(vehiculo_id)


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

        ver_todos = (
            self.request.query_params.get('all')
            and es_admin(self.request.user)
        )

        if not ver_todos:
            queryset = queryset.filter(publicado=True)

        return queryset


@api_view(['GET'])
@permission_classes([AllowAny])
def buscar_talleres_ubicacion(request):
    latitud = request.query_params.get('latitud')
    longitud = request.query_params.get('longitud')
    radio = request.query_params.get('radio', 5000)

    if not latitud or not longitud:
        return Response(
            {'mensaje': 'Debe proporcionar latitud y longitud.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        latitud = float(latitud)
        longitud = float(longitud)
        radio = int(radio)

        if not -90 <= latitud <= 90:
            raise ValueError()

        if not -180 <= longitud <= 180:
            raise ValueError()

        if not 1 <= radio <= 50000:
            raise ValueError()

    except (ValueError, TypeError):
        return Response(
            {'mensaje': 'Las coordenadas o el radio no son válidos.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    return consultar_google_places(latitud, longitud, radio)


@api_view(['GET'])
@permission_classes([AllowAny])
def buscar_talleres_comuna(request):
    comuna = request.query_params.get('comuna', '').strip()

    if not comuna:
        return Response(
            {'mensaje': 'Debe proporcionar una comuna.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        geocode_url = 'https://maps.googleapis.com/maps/api/geocode/json'

        geocode_response = requests.get(
            geocode_url,
            params={
                'address': f'{comuna}, Chile',
                'key': settings.GOOGLE_PLACES_API_KEY
            },
            timeout=15
        )

        geocode_response.raise_for_status()
        geocode_data = geocode_response.json()

        if geocode_data.get('status') != 'OK':
            return Response(
                {'mensaje': 'No se pudo encontrar la comuna.'},
                status=status.HTTP_404_NOT_FOUND
            )

        ubicacion = geocode_data['results'][0]['geometry']['location']

        return consultar_google_places(
            ubicacion['lat'],
            ubicacion['lng'],
            5000
        )

    except requests.RequestException as error:
        print("ERROR GOOGLE GEOCODING:", str(error))

        return Response(
            {
                'mensaje': 'Error al consultar Google Geocoding.',
                'detalle': str(error)
            },
            status=status.HTTP_502_BAD_GATEWAY
        )


def consultar_google_places(latitud, longitud, radio):
    api_key = getattr(settings, 'GOOGLE_PLACES_API_KEY', None)

    print("\n========== DEBUG GOOGLE PLACES ==========")
    print("Archivo:", __file__)
    print("Clave configurada:", bool(api_key))
    print("Longitud:", len(api_key) if api_key else 0)
    print(
        "Huella:",
        hashlib.sha256(api_key.encode()).hexdigest()
        if api_key else "SIN CLAVE"
    )
    print("=========================================\n")

    if not api_key:
        return Response(
            {'mensaje': 'La API Key de Google Places no está configurada.'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )

    headers = {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': api_key,
        'X-Goog-FieldMask': (
            'places.id,'
            'places.displayName,'
            'places.formattedAddress,'
            'places.location,'
            'places.nationalPhoneNumber,'
            'places.types'
        )
    }

    body = {
        'includedTypes': ['car_repair'],
        'maxResultCount': 20,
        'locationRestriction': {
            'circle': {
                'center': {
                    'latitude': latitud,
                    'longitude': longitud
                },
                'radius': radio
            }
        }
    }

    try:
        response = requests.post(
            GOOGLE_PLACES_URL,
            headers=headers,
            json=body,
            timeout=20
        )

        print("GOOGLE HTTP:", response.status_code)

        response.raise_for_status()
        data = response.json()

        talleres = []

        for lugar in data.get('places', []):
            ubicacion = lugar.get('location', {})

            talleres.append({
                'place_id': lugar.get('id'),
                'nombre': lugar.get('displayName', {}).get('text', ''),
                'direccion': lugar.get('formattedAddress', ''),
                'telefono': lugar.get('nationalPhoneNumber'),
                'latitud': ubicacion.get('latitude'),
                'longitud': ubicacion.get('longitude'),
                'origen': 'google'
            })

        return Response(
            {
                'success': True,
                'total': len(talleres),
                'talleres': talleres
            },
            status=status.HTTP_200_OK
        )

    except requests.HTTPError as error:
        print("ERROR HTTP GOOGLE PLACES:", str(error))
        print("RESPUESTA GOOGLE:", response.text)

        return Response(
            {
                'mensaje': 'Google Places rechazó la solicitud.',
                'detalle': response.text
            },
            status=status.HTTP_502_BAD_GATEWAY
        )

    except requests.RequestException as error:
        print("ERROR DE CONEXIÓN GOOGLE PLACES:", str(error))

        return Response(
            {
                'mensaje': 'No fue posible conectar con Google Places.',
                'detalle': str(error)
            },
            status=status.HTTP_502_BAD_GATEWAY
        )


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    identificador = (
        request.data.get('identificador')
        or request.data.get('correo')
        or request.data.get('rut')
        or request.data.get('nombre')
    )

    password = request.data.get('password')

    if not identificador or not password:
        return Response(
            {
                'success': False,
                'mensaje': 'Debe ingresar su RUT, nombre o correo y contraseña.'
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    identificador = str(identificador).strip()
    password = str(password)

    try:
        usuario = Usuario.objects.select_related('rol').get(
            (
                Q(correo__iexact=identificador) |
                Q(rut__iexact=identificador) |
                Q(nombre__iexact=identificador)
            ),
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
        clave_correcta = check_password(password, clave_guardada)
    else:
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
