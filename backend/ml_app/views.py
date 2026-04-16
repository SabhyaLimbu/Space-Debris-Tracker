"""
ml_app/views.py
All satellite/debris data is served from the local Django database.
NO live CelesTrak requests are made here.
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from rest_framework import status
from .models import Dataset
from .serializers import DatasetSerializer
from .services.regression import train_regression_model
from .services.classification import train_logistic_model
from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes
import joblib
import numpy as np
import os

# Import Satellite model from the main backend app
from backend.models import Satellite

MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model/collision_model.pkl')
model = joblib.load(MODEL_PATH)


# ── Helpers ───────────────────────────────────────────────────────────────────

def safe_float(value, default=0.0):
    try:
        return float(value)
    except (TypeError, ValueError):
        return default


# ── Prediction API ────────────────────────────────────────────────────────────

@api_view(['POST'])
@permission_classes([AllowAny])
def predict_risk(request):
    features = [
        safe_float(request.data.get('distance')),
        safe_float(request.data.get('relative_velocity')),
        safe_float(request.data.get('altitude')),
        safe_float(request.data.get('inclination')),
        safe_float(request.data.get('eccentricity')),
        safe_float(request.data.get('mean_motion')),
        safe_float(request.data.get('period')),
        safe_float(request.data.get('apogee')),
        safe_float(request.data.get('perigee')),
        safe_float(request.data.get('radar_cross_section')),
        safe_float(request.data.get('mass')),
        safe_float(request.data.get('area')),
        safe_float(request.data.get('launch_year')),
        safe_float(request.data.get('object_age')),
        safe_float(request.data.get('orbit_type')),
        safe_float(request.data.get('solar_activity')),
        safe_float(request.data.get('debris_density')),
    ]
    prediction = model.predict(np.array([features]))[0]
    return Response({"risk": int(prediction)})


# ── Train model ───────────────────────────────────────────────────────────────

@method_decorator(csrf_exempt, name="dispatch")
class TrainModelView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        print("TRAIN REQUEST RECEIVED")
        serializer = DatasetSerializer(data=request.data)
        if serializer.is_valid():
            dataset    = serializer.save()
            csv_path   = dataset.file.path
            model_type = request.data.get("model_type")
            target_col = request.data.get("target_column")

            if model_type == "regression":
                result = train_regression_model(csv_path, target_col)
            elif model_type == "logistic":
                result = train_logistic_model(csv_path, target_col)
            else:
                return Response({"error": "Invalid model type"}, status=400)

            return Response(result, status=200)
        return Response(serializer.errors, status=400)


# ── Cosmos debris — read from LOCAL DB, no CelesTrak ─────────────────────────

@api_view(["GET"])
@permission_classes([AllowAny])
def cosmos_debris(request):
    """
    Returns cosmos-2251 debris from the local database.
    Previously this fetched live from CelesTrak — now DB-only.
    """
    limit  = int(request.query_params.get("limit", 200))

    # Cosmos-2251 debris objects have "COSMOS 2251 DEB" in their name
    qs = Satellite.objects.filter(
        name__icontains="COSMOS 2251"
    ).values("name", "tle1", "tle2")[:limit]

    # Fallback: if no cosmos debris in DB, return any DEBRIS objects
    if not qs.exists():
        qs = Satellite.objects.filter(
            object_type="DEBRIS"
        ).values("name", "tle1", "tle2")[:limit]

    data = [
        {"name": s["name"], "tle1": s["tle1"], "tle2": s["tle2"], "type": "debris"}
        for s in qs
    ]
    return Response(data)


# ── Satellite list — read from LOCAL DB, no CelesTrak ────────────────────────

@api_view(["GET"])
@permission_classes([AllowAny])
def satellite_list(request):
    """
    Returns active satellites from the local database.
    Previously this fetched live from CelesTrak on every request — now DB-only.
    """
    limit = int(request.query_params.get("limit", 500))

    qs = Satellite.objects.filter(
        object_type="SATELLITE"
    ).values("norad_id", "name", "tle1", "tle2", "object_type")[:limit]

    data = [
        {
            "id":   s["norad_id"],
            "name": s["name"],
            "tle1": s["tle1"],
            "tle2": s["tle2"],
            "type": "satellite",
        }
        for s in qs
    ]
    return Response(data)