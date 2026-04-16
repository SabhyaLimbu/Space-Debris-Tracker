from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    user      = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    bio       = models.TextField(blank=True, default="")
    location  = models.CharField(max_length=150, blank=True, default="")
    website   = models.URLField(blank=True, default="")
    twitter   = models.URLField(blank=True, default="")
    github    = models.URLField(blank=True, default="")
    linkedin  = models.URLField(blank=True, default="")
    avatar    = models.ImageField(upload_to="avatars/", blank=True, null=True)
 
    def __str__(self):
        return self.user.username