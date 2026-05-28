import os
import importlib.util
import pandas as pd
import json
from django.http import JsonResponse
from django.views import View
from django.contrib.auth.mixins import LoginRequiredMixin
from .models import AccessibilityPreference
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework import viewsets, filters
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import AllowAny
from django.contrib.auth.models import User
from google.oauth2 import id_token
from google.auth.transport import requests
from .models import Satellite
from .serializers import SatelliteSerializer

# Guard optional model so a missing migration never 500s the whole app
try:
    from .models import DebrisData
except ImportError:
    DebrisData = None

GOOGLE_CLIENT_ID = "133751148687-4atncj6bcvsli07pm1kjqhh8rri9aldv.apps.googleusercontent.com"

CSV_PATH       = r"D:\SpaceDebrisTracker\ml_training\train_data.csv"  # training only
TEST_CSV_PATH  = r"D:\SpaceDebrisTracker\ml_training\test_data.csv"   # API + analytics


def _get_predictor():
    """Lazy-load predict_collision to avoid circular imports."""
    path = r"D:\SpaceDebrisTracker\ml_training\predict_collision.py"
    spec = importlib.util.spec_from_file_location("predict_collision", path)
    mod  = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

#  ORIGINAL VIEWS 

@api_view(["POST"])
def process_fits_file(request, file_name):
    if DebrisData is None:
        return Response({"error": "DebrisData model not available"}, status=501)
    df = read_fits_file(file_name)
    predictions = []
    for _, row in df.iterrows():
        data = {
            "size": row["size"],
            "velocity": row["velocity"],
            "orbit_altitude": row["orbit_altitude"],
        }
        risk = predict_risk(data)
        DebrisData.objects.create(
            name=row.get("Name", "Debris"),
            size=row["size"],
            velocity=row["velocity"],
            orbit_altitude=row["orbit_altitude"],
            predicted_risk=risk,
        )
        predictions.append({"name": row.get("Name", "Debris"), "predicted_risk": risk})
    return Response(predictions)


@api_view(["POST"])
def google_login(request):
    token = request.data.get("token")
    if not token:
        return Response({"error": "No token provided"}, status=400)
    try:
        idinfo   = id_token.verify_oauth2_token(token, requests.Request(), GOOGLE_CLIENT_ID)
        email    = idinfo["email"]
        name     = idinfo.get("name", "")
        username = email.split("@")[0]
        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": username,
                "first_name": name.split()[0] if name else "",
                "last_name": " ".join(name.split()[1:]) if len(name.split()) > 1 else "",
            },
        )
        if not created and not user.username:
            user.username = username
            user.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            "access":  str(refresh.access_token),
            "refresh": str(refresh),
            "user": {
                "id":       user.id,
                "username": user.username,
                "email":    user.email,
                "name":     user.get_full_name() or name,
            },
        })
    except ValueError as e:
        return Response({"error": f"Invalid Google token: {str(e)}"}, status=400)


# Satellite API

class SatellitePagination(PageNumberPagination):
    page_size              = 500
    page_size_query_param  = "page_size"
    max_page_size          = 5000


class SatelliteViewSet(viewsets.ReadOnlyModelViewSet):
    queryset           = Satellite.objects.all()
    serializer_class   = SatelliteSerializer
    pagination_class   = SatellitePagination
    permission_classes = [AllowAny]
    filter_backends    = [filters.SearchFilter, filters.OrderingFilter]
    search_fields      = ["name", "norad_id", "object_type"]
    ordering_fields    = ["norad_id", "name", "object_type"]
    ordering           = ["norad_id"]


def parse_tle_file(filename, object_type="SATELLITE"):
    """Read a 3-line TLE text file and return a list of dicts."""
    file_path = os.path.join(os.path.dirname(__file__), "data", filename)
    satellites = []
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            lines = [l.strip() for l in f if l.strip()]
        for i in range(0, len(lines) - 2, 3):
            satellites.append({
                "name":        lines[i],
                "line1":       lines[i + 1],
                "line2":       lines[i + 2],
                "object_type": object_type,
                "risk":        "low",
            })
    except FileNotFoundError:
        pass
    except Exception as e:
        print(f"Error reading {filename}: {e}")
    return satellites


# NEW ML VIEWS 

@api_view(["GET"])
@permission_classes([AllowAny])
def collision_data(request):
    """
    Returns top 200 conjunction events with REAL ML predictions.
    GET /api/collisions/
    """
    try:
        predictor = _get_predictor()
        df = pd.read_csv(TEST_CSV_PATH).fillna(0).head(200)

        df16 = df.reindex(columns=predictor.FEATURES_16, fill_value=0)
        df17 = df.reindex(columns=predictor.FEATURES_17, fill_value=0)

        df["collision_flag"]        = predictor.collision_classifier.predict(df16)
        df["collision_probability"] = predictor.collision_classifier.predict_proba(df16)[:, 1].round(6)
        df["risk_score"]            = predictor.risk_regression.predict(df16).round(4)
        df["risk_classification"]   = predictor.collision_risk_classifier.predict(df17)
        df["risk_regression_score"] = predictor.collision_risk_regression.predict(df17).round(4)

        def level(p):
            if p >= 0.15:  return "HIGH"
            if p >= 0.05:  return "MEDIUM"
            return "LOW"

        df["risk_level"] = df["collision_probability"].apply(level)

        records = []
        for i, row in df.iterrows():
            records.append({
                "id":                    f"CONJ-{i+1}",
                "primary":               f"SAT-{i}",
                "secondary":             "DEBRIS",
                "miss_distance":         round(float(row.get("miss_distance", 0)), 3),
                "relative_speed":        round(float(row.get("relative_speed", 0)), 3),
                "time_to_tca":           round(float(row.get("time_to_tca", 0)), 4),
                "collision_probability": round(float(row["collision_probability"]), 6),
                "risk_level":            row["risk_level"],
                "risk_score":            float(row["risk_score"]),
                "status":                "MONITORING" if row["risk_level"] == "LOW" else "WARNING",
            })

        dist = df["risk_level"].value_counts().to_dict()

        return Response({
            "count":             len(records),
            "risk_distribution": {
                "HIGH":   dist.get("HIGH", 0),
                "MEDIUM": dist.get("MEDIUM", 0),
                "LOW":    dist.get("LOW", 0),
            },
            "results": records,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(["POST"])
@permission_classes([AllowAny])
def assess_collision(request):
    """
    Predict collision risk for a single object.
    POST /api/assess/
    """
    try:
        predictor = _get_predictor()
        result    = predictor.predict_single(dict(request.data))
        return Response(result)
    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(["GET"])
@permission_classes([AllowAny])
def model_analytics(request):
    """
    Returns evaluation metrics for all 3 models.
    GET /api/analytics/
    """
    try:
        predictor = _get_predictor()
        metrics   = predictor.get_model_metrics()

        df = pd.read_csv(TEST_CSV_PATH).fillna(0)
        df16 = df.reindex(columns=predictor.FEATURES_16, fill_value=0)
        preds = predictor.collision_classifier.predict_proba(df16)[:, 1]

        high   = int((preds >= 0.15).sum())
        medium = int(((preds >= 0.05) & (preds < 0.15)).sum())
        low    = int((preds < 0.05).sum())

        return Response({
            "model_metrics": metrics,
            "dataset_stats": {
                "total_events": len(df),
                "high_risk":    high,
                "medium_risk":  medium,
                "low_risk":     low,
            },
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)


@api_view(["POST"])
@permission_classes([AllowAny])
def orbital_prediction(request):
    """
    Returns risk trend over time.
    POST /api/orbital-prediction/
    """
    try:
        predictor  = _get_predictor()
        data       = dict(request.data)
        base_tca   = float(data.get("time_to_tca", 2.0))
        time_steps = [base_tca, base_tca * 0.75, base_tca * 0.5, base_tca * 0.25, 0.1]
        trend      = []

        for t in time_steps:
            d = dict(data)
            d["time_to_tca"] = t
            result = predictor.predict_single(d)
            trend.append({
                "time_to_tca":           round(t, 4),
                "collision_probability": result["collision_probability"],
                "risk_level":            result["risk_level"],
                "risk_score":            result["risk_score"],
            })

        return Response({
            "event_id": data.get("event_id", "UNKNOWN"),
            "trend":    trend,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)
    

class AccessibilityPreferenceView(LoginRequiredMixin, View):
 
    def get(self, request):
        try:
            pref, _ = AccessibilityPreference.objects.get_or_create(user=request.user)
            return JsonResponse({
                'theme':       pref.theme,
                'font_size':   pref.font_size,
                'contrast':    pref.contrast,
                'dyslexia':    pref.dyslexia,
                'pause_anim':  pref.pause_anim,
                'focus_mode':  pref.focus_mode,
                'hide_images': pref.hide_images,
                'sepia':       pref.sepia,
                'hl_headings': pref.hl_headings,
                'line_height': pref.line_height,
                'tts_speed':   pref.tts_speed,
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
 
    def post(self, request):
        try:
            data = json.loads(request.body)
            pref, _ = AccessibilityPreference.objects.get_or_create(user=request.user)
            if 'theme'       in data: pref.theme       = str(data['theme'])
            if 'font_size'   in data: pref.font_size   = int(data['font_size'])
            if 'contrast'    in data: pref.contrast    = str(data['contrast'])
            if 'dyslexia'    in data: pref.dyslexia    = bool(data['dyslexia'])
            if 'pause_anim'  in data: pref.pause_anim  = bool(data['pause_anim'])
            if 'focus_mode'  in data: pref.focus_mode  = bool(data['focus_mode'])
            if 'hide_images' in data: pref.hide_images = bool(data['hide_images'])
            if 'sepia'       in data: pref.sepia       = bool(data['sepia'])
            if 'hl_headings' in data: pref.hl_headings = bool(data['hl_headings'])
            if 'line_height' in data: pref.line_height = float(data['line_height'])
            if 'tts_speed'   in data: pref.tts_speed   = float(data['tts_speed'])
            pref.save()
            return JsonResponse({'status': 'ok'})
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)