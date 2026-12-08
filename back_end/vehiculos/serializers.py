from django.contrib.auth.hashers import make_password
from rest_framework import serializers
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


class RolSerializer(serializers.ModelSerializer):
    class Meta:
        model = Rol
        fields = '__all__'


class UsuarioSerializer(serializers.ModelSerializer):
    """
    Serializer para el CRUD interno de usuarios (/api/usuarios/).
    Siempre guarda la contraseña con hash.
    """

    class Meta:
        model = Usuario
        fields = '__all__'
        extra_kwargs = {
            'password': {'write_only': True}
        }

    def create(self, validated_data):
        password = validated_data.get('password')

        if password:
            validated_data['password'] = make_password(password)

        return super().create(validated_data)

    def update(self, instance, validated_data):
        if 'password' in validated_data:
            password = validated_data['password']

            if password:
                validated_data['password'] = make_password(password)
            else:
                # Si viene vacía, se conserva la contraseña actual.
                validated_data.pop('password')

        return super().update(instance, validated_data)


class RegistroSerializer(serializers.ModelSerializer):
    """
    Serializer SOLO para el registro público.
    No acepta 'rol' ni 'estado' desde el cliente:
    el rol siempre es 'Usuario'.
    """

    password = serializers.CharField(
        write_only=True,
        min_length=6,
        max_length=100
    )

    class Meta:
        model = Usuario
        fields = ['nombre', 'correo', 'rut', 'password', 'telefono']

    def validate(self, datos):
        rol = Rol.objects.filter(nombre_rol__iexact='Usuario').first()

        if rol is None:
            raise serializers.ValidationError(
                'No existe el rol "Usuario" en la base de datos.'
            )

        datos['rol'] = rol
        return datos

    def create(self, validated_data):
        validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)


class TipoVehiculoSerializer(serializers.ModelSerializer):
    class Meta:
        model = TipoVehiculo
        fields = '__all__'


class VehiculoSerializer(serializers.ModelSerializer):
    tipo_vehiculo_nombre = serializers.CharField(
        source='tipo_vehiculo.nombre_tipo',
        read_only=True
    )

    class Meta:
        model = Vehiculo
        fields = '__all__'


class ProveedorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Proveedor
        fields = '__all__'


class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = '__all__'


class PersonalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Personal
        fields = '__all__'


class MantencionSerializer(serializers.ModelSerializer):
    vehiculo_patente = serializers.CharField(
        source='vehiculo.patente',
        read_only=True
    )

    vehiculo_marca = serializers.CharField(
        source='vehiculo.marca',
        read_only=True
    )

    vehiculo_modelo = serializers.CharField(
        source='vehiculo.modelo',
        read_only=True
    )

    vehiculo_estado = serializers.CharField(
        source='vehiculo.estado_operativo',
        read_only=True
    )

    vehiculo_estado_operativo = serializers.CharField(
        source='vehiculo.estado_operativo',
        read_only=True
    )

    vehiculo_imagen = serializers.SerializerMethodField()

    usuario_responsable_nombre = serializers.CharField(
        source='usuario_responsable.nombre',
        read_only=True
    )

    class Meta:
        model = Mantencion
        # Incluye todos los campos del modelo Mantencion, incluyendo:
        # materiales, insumos, horas_trabajadas, valor_mano_obra, valor_total y costo_total.
        fields = '__all__'

    def get_vehiculo_imagen(self, obj):
        if not obj.vehiculo:
            return None

        imagen = getattr(obj.vehiculo, 'imagen', None) or getattr(obj.vehiculo, 'foto', None)
        if not imagen:
            return None

        if hasattr(imagen, 'url'):
            request = self.context.get('request')
            return request.build_absolute_uri(imagen.url) if request else imagen.url

        return imagen


class CostoMantencionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CostoMantencion
        fields = '__all__'


class DetalleMantencionSerializer(serializers.ModelSerializer):
    class Meta:
        model = DetalleMantencion
        fields = '__all__'


class MantencionPersonalSerializer(serializers.ModelSerializer):
    class Meta:
        model = MantencionPersonal
        fields = '__all__'


class PuntoInteresSerializer(serializers.ModelSerializer):
    class Meta:
        model = PuntoInteres
        fields = '__all__'