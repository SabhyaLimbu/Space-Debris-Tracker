from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ["id", "username", "email"]


class RegisterSerializer(serializers.ModelSerializer):
    class Meta:
        model  = User
        fields = ["username", "email", "password"]
        extra_kwargs = {"password": {"write_only": True}}

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    username    = serializers.CharField(source="user.username", read_only=True)
    email       = serializers.CharField(source="user.email",    read_only=True)
    date_joined = serializers.DateTimeField(source="user.date_joined", read_only=True)
    avatar      = serializers.ImageField(required=False, allow_null=True)

    class Meta:
        model  = UserProfile
        fields = [
            "user", "username", "email", "date_joined",
            "bio", "location", "website",
            "twitter", "github", "linkedin", "avatar",
        ]
        read_only_fields = ["user", "username", "email", "date_joined"]

    def to_representation(self, instance):
        rep = super().to_representation(instance)
        request = self.context.get("request")
        if instance.avatar:
            if request:
                rep["avatar"] = request.build_absolute_uri(instance.avatar.url)
            else:
                rep["avatar"] = f"https://space-debris-tracker-o6u9.onrender.com{instance.avatar.url}"
        else:
            rep["avatar"] = None
        return rep