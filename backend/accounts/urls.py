from django.urls import path
from .views import RegisterView, ProtectedView, UserView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from .views import RegisterView, ProtectedView, google_login, CustomLoginView 
from .views import CustomLoginView
from .views import forgot_password, verify_reset_otp, reset_password
from . import views
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)


urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('protected/', ProtectedView.as_view(), name='protected'),
    path('login/', CustomLoginView.as_view(), name='login'),
    path('user/', UserView.as_view(), name='user'),
    path('google/login/', google_login),
    path("forgot-password", forgot_password),
    path("verify-reset-otp", verify_reset_otp),
    path("reset-password", reset_password),
    path("profile/", views.user_profile, name="profile"),
    

]
