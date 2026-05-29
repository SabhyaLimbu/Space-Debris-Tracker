from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.routers import DefaultRouter
from .views import AccessibilityPreferenceView
from django.conf import settings
from django.conf.urls.static import static
from backend.views import (
    google_login,
    SatelliteViewSet,
    collision_data,
    assess_collision,
    model_analytics,
    orbital_prediction,
)


@api_view(['GET'])
@permission_classes([AllowAny])
def home(request):
    return Response({
        "message": "Space Debris API is running",
        "endpoints": {
            "admin": "/admin/",
            "api": "/api/"
        }
    })


router = DefaultRouter()
router.register(r"satellites", SatelliteViewSet, basename="satellite")

urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),

    path('api/accessibility/preferences/', AccessibilityPreferenceView.as_view()),

    path("api/", include(router.urls)),

    # Auth routes
    path('auth/google/', google_login),
    path('api/', include('accounts.urls')),

    # ML routes
    path('api/', include('ml_app.urls')),

    # Collision + ML endpoints
    path("api/collisions/",         collision_data,     name="collisions"),
    path("api/assess/",             assess_collision,   name="assess"),
    path("api/analytics/",          model_analytics,    name="analytics"),
    path("api/orbital-prediction/", orbital_prediction, name="orbital-prediction"),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT) 