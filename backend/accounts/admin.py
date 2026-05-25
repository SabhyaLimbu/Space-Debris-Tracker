from django.contrib import admin
from accounts.models import UserProfile
from backend.models import DebrisData, Satellite
from ml_app.models import Dataset

admin.site.register(UserProfile)
admin.site.register(DebrisData)
admin.site.register(Satellite)
admin.site.register(Dataset)