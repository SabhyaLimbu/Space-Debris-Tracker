from django.db import models
from django.contrib.auth import get_user_model

User = get_user_model()
 
class AccessibilityPreference(models.Model):
    THEME_CHOICES    = [('dark','Dark'),('light','Light'),('sepia','Sepia')]
    CONTRAST_CHOICES = [('normal','Normal'),('high','High'),('low','Low')]
 
    user        = models.OneToOneField(User, on_delete=models.CASCADE,
                                       related_name='accessibility_pref')
    theme       = models.CharField(max_length=10, choices=THEME_CHOICES, default='dark')
    font_size   = models.IntegerField(default=100)
    contrast    = models.CharField(max_length=10, choices=CONTRAST_CHOICES, default='normal')
    dyslexia    = models.BooleanField(default=False)
    pause_anim  = models.BooleanField(default=False)
    focus_mode  = models.BooleanField(default=False)
    hide_images = models.BooleanField(default=False)
    sepia       = models.BooleanField(default=False)
    hl_headings = models.BooleanField(default=False)
    line_height = models.FloatField(default=1.5)
    tts_speed   = models.FloatField(default=1.0)
    updated     = models.DateTimeField(auto_now=True)
 
    def __str__(self):
        return f"{self.user.username} accessibility prefs"
    

class DebrisData(models.Model):
    name           = models.CharField(max_length=255)
    size           = models.FloatField()
    velocity       = models.FloatField()
    orbit_altitude = models.FloatField()
    predicted_risk = models.CharField(max_length=50)
    created_at     = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class Satellite(models.Model):
    OBJECT_TYPE_CHOICES = [
        ("PAYLOAD",     "Payload"),
        ("ROCKET BODY", "Rocket Body"),
        ("DEBRIS",      "Debris"),
        ("UNKNOWN",     "Unknown"),
        ("TBA",         "TBA"),
    ]

    norad_id        = models.IntegerField(unique=True, db_index=True)
    name            = models.CharField(max_length=255)
    intl_designator = models.CharField(max_length=20, blank=True, null=True)
    object_type     = models.CharField(max_length=20, choices=OBJECT_TYPE_CHOICES, default="UNKNOWN")

    tle1            = models.CharField(max_length=100)
    tle2            = models.CharField(max_length=100)

    inclination     = models.FloatField(blank=True, null=True)
    apogee          = models.IntegerField(blank=True, null=True)
    perigee         = models.IntegerField(blank=True, null=True)
    period          = models.FloatField(blank=True, null=True)
    rcs_size        = models.CharField(max_length=10, blank=True, null=True)
    country         = models.CharField(max_length=10, blank=True, null=True)

    is_active       = models.BooleanField(default=False)
    launch_date     = models.DateField(blank=True, null=True)
    decay_date      = models.DateField(blank=True, null=True)
    epoch           = models.DateTimeField(blank=True, null=True)

    updated_at      = models.DateTimeField(auto_now=True)
    created_at      = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["norad_id"]

    def __str__(self):
        return f"{self.name} (NORAD {self.norad_id}) [{self.object_type}]"