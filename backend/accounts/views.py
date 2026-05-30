from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from google.auth.transport import requests
from google.oauth2 import id_token
import random
import time
from django.core.mail import send_mail
from google.auth.transport import requests as google_requests 
from google.oauth2 import id_token
import requests  #  regular HTTP requests

from .models import UserProfile
from .serializers import RegisterSerializer, UserSerializer, UserProfileSerializer


#  Registration 
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


#  Protected test endpoint 
class ProtectedView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({"message": f"Hello {request.user.username}, you are authenticated!"})


# Current user 
class UserView(generics.RetrieveAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


#  Login (returns access + refresh + user) 
class CustomLoginView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        user = User.objects.get(username=request.data["username"])
        response.data["user"] = UserSerializer(user).data
        return response


# Home check 
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def home(request):
    return Response({"message": "Backend is working!"})


# Profile (GET + PATCH with avatar upload) 
from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password
from google.auth.transport import requests
from google.oauth2 import id_token
import random
import time
from django.core.mail import send_mail
from google.auth.transport import requests as google_requests 
from google.oauth2 import id_token
import requests  #  regular HTTP requests

from .models import UserProfile
from .serializers import RegisterSerializer, UserSerializer, UserProfileSerializer


#  Registration 
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


#  Protected test endpoint 
class ProtectedView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response({"message": f"Hello {request.user.username}, you are authenticated!"})


# Current user 
class UserView(generics.RetrieveAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


#  Login (returns access + refresh + user) 
class CustomLoginView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        user = User.objects.get(username=request.data["username"])
        response.data["user"] = UserSerializer(user).data
        return response


# Home check 
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def home(request):
    return Response({"message": "Backend is working!"})


# Profile (GET + PATCH with avatar upload) 
@api_view(['GET', 'PATCH'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def user_profile(request):
    profile, _ = UserProfile.objects.get_or_create(user=request.user)

    if request.method == 'GET':
        serializer = UserProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)

    # Handle remove avatar
    if request.data.get("remove_avatar") == "true":
        if profile.avatar:
            profile.avatar.delete(save=False)
            profile.avatar = None
            profile.save()
        serializer = UserProfileSerializer(profile, context={"request": request})
        return Response(serializer.data)

    # Normal PATCH
    serializer = UserProfileSerializer(
        profile, data=request.data, partial=True, context={"request": request}
    )
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=400)


# Change Password 
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    current_password = request.data.get("current_password")
    new_password = request.data.get("new_password")

    if not user.check_password(current_password):
        return Response({"detail": "Current password is incorrect."}, status=400)

    if not new_password or len(new_password) < 8:
        return Response({"detail": "Password must be at least 8 characters."}, status=400)

    user.set_password(new_password)
    user.save()
    return Response({"detail": "Password updated successfully."})


# Google Login 
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def google_login(request):
    access_token = request.data.get("access_token") or request.data.get("token")

    if not access_token:
        return Response({"error": "Access token required"}, status=400)

    try:
        # Use regular requests to call Google userinfo
        google_response = requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )

        if google_response.status_code != 200:
            return Response({"error": "Invalid Google token"}, status=400)

        google_data = google_response.json()
        email = google_data.get("email")
        name  = google_data.get("name", "")

        if not email:
            return Response({"error": "Email not found"}, status=400)

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email.split("@")[0],
                "first_name": name.split(" ")[0] if name else "",
                "last_name":  name.split(" ")[-1] if name and " " in name else "",
            }
        )

        refresh = RefreshToken.for_user(user)

        return Response({
            "access":  str(refresh.access_token),
            "refresh": str(refresh),
            "user":    UserSerializer(user).data,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=400)


# Password Reset with OTP 
reset_otp_store = {}

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def forgot_password(request):
    email = request.data.get("email")

    if not email:
        return Response({"message": "Email is required"}, status=400)

    try:
        User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"message": "Email not registered"}, status=404)

    otp = str(random.randint(100000, 999999))
    reset_otp_store[email] = {"otp": otp, "expires": time.time() + 300}

    send_mail(
        "Password Reset OTP",
        f"Your OTP is {otp}. It expires in 5 minutes.",
        "yourgmail@gmail.com",
        [email],
        fail_silently=False,
    )

    return Response({"message": "OTP sent to email"})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def verify_reset_otp(request):
    email = request.data.get("email")
    otp = request.data.get("otp")
    record = reset_otp_store.get(email)

    if not record:
        return Response({"message": "No OTP found"}, status=400)
    if time.time() > record["expires"]:
        return Response({"message": "OTP expired"}, status=400)
    if record["otp"] != otp:
        return Response({"message": "Invalid OTP"}, status=400)

    return Response({"message": "OTP verified"})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def reset_password(request):
    email = request.data.get("email")
    new_password = request.data.get("newPassword")
    record = reset_otp_store.get(email)

    if not record:
        return Response({"message": "Unauthorized"}, status=400)

    try:
        user = User.objects.get(email=email)
        user.password = make_password(new_password)
        user.save()
    except User.DoesNotExist:
        return Response({"message": "User not found"}, status=404)

    del reset_otp_store[email]
    return Response({"message": "Password reset successful"})


# Change Password 
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    user = request.user
    current_password = request.data.get("current_password")
    new_password = request.data.get("new_password")

    if not user.check_password(current_password):
        return Response({"detail": "Current password is incorrect."}, status=400)

    if not new_password or len(new_password) < 8:
        return Response({"detail": "Password must be at least 8 characters."}, status=400)

    user.set_password(new_password)
    user.save()
    return Response({"detail": "Password updated successfully."})


# Google Login 
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def google_login(request):
    access_token = request.data.get("access_token") or request.data.get("token")

    if not access_token:
        return Response({"error": "Access token required"}, status=400)

    try:
        # Use regular requests to call Google userinfo
        google_response = requests.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {access_token}"}
        )

        if google_response.status_code != 200:
            return Response({"error": "Invalid Google token"}, status=400)

        google_data = google_response.json()
        email = google_data.get("email")
        name  = google_data.get("name", "")

        if not email:
            return Response({"error": "Email not found"}, status=400)

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "username": email.split("@")[0],
                "first_name": name.split(" ")[0] if name else "",
                "last_name":  name.split(" ")[-1] if name and " " in name else "",
            }
        )

        refresh = RefreshToken.for_user(user)

        return Response({
            "access":  str(refresh.access_token),
            "refresh": str(refresh),
            "user":    UserSerializer(user).data,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=400)


# Password Reset with OTP 
reset_otp_store = {}

@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def forgot_password(request):
    email = request.data.get("email")

    if not email:
        return Response({"message": "Email is required"}, status=400)

    try:
        User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({"message": "Email not registered"}, status=404)

    otp = str(random.randint(100000, 999999))
    reset_otp_store[email] = {"otp": otp, "expires": time.time() + 300}

    send_mail(
        "Password Reset OTP",
        f"Your OTP is {otp}. It expires in 5 minutes.",
        "yourgmail@gmail.com",
        [email],
        fail_silently=False,
    )

    return Response({"message": "OTP sent to email"})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def verify_reset_otp(request):
    email = request.data.get("email")
    otp = request.data.get("otp")
    record = reset_otp_store.get(email)

    if not record:
        return Response({"message": "No OTP found"}, status=400)
    if time.time() > record["expires"]:
        return Response({"message": "OTP expired"}, status=400)
    if record["otp"] != otp:
        return Response({"message": "Invalid OTP"}, status=400)

    return Response({"message": "OTP verified"})


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def reset_password(request):
    email = request.data.get("email")
    new_password = request.data.get("newPassword")
    record = reset_otp_store.get(email)

    if not record:
        return Response({"message": "Unauthorized"}, status=400)

    try:
        user = User.objects.get(email=email)
        user.password = make_password(new_password)
        user.save()
    except User.DoesNotExist:
        return Response({"message": "User not found"}, status=404)

    del reset_otp_store[email]
    return Response({"message": "Password reset successful"})