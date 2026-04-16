from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'password', 'password2')

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError(
                {"password": "Passwords do not match."}
            )
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')

        user = User.objects.create(
            username=validated_data['username'],
            email=validated_data['email']
        )

        user.set_password(validated_data['password'])
        user.save()

        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email')

 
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