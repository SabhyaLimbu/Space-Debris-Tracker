from rest_framework import serializers
from .models import Satellite


class SatelliteSerializer(serializers.ModelSerializer):
    class Meta:
        model  = Satellite
        fields = [
            "id", "norad_id", "name", "intl_designator", "object_type",
            "tle1", "tle2",
            "inclination", "apogee", "perigee", "period",
            "rcs_size", "country", "is_active",
            "launch_date", "decay_date", "epoch", "updated_at",
        ]