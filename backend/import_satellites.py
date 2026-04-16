import os
import django
import random

# Setup Django
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

from backend.models import Satellite

# FIX: get correct directory of this file
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Files to load
FILES = [
    ("active.txt", "SATELLITE"),
    ("stations.txt", "SATELLITE"),
]

all_lines = []

# Read all files
for file, obj_type in FILES:
    try:
        file_path = os.path.join(BASE_DIR, file)

        print(f"Reading: {file_path}")

        with open(file_path, "r") as f:
            lines = [line.strip() for line in f.readlines() if line.strip()]

            for i in range(0, len(lines) - 2, 3):
                name = lines[i]
                tle1 = lines[i + 1]
                tle2 = lines[i + 2]

                all_lines.append((name, tle1, tle2, obj_type))

    except FileNotFoundError:
        print(f"{file} not found, skipping...")


count = 0
skipped = 0

# Save to database
for name, tle1, tle2, obj_type in all_lines:

    name_upper = name.upper()

    # Detect real types first
    if "DEB" in name_upper:
        obj_type = "DEBRIS"
    elif "R/B" in name_upper or "ROCKET" in name_upper:
        obj_type = "ROCKET BODY"
    else:
        # fallback distribution
        rand = random.random()
        if rand < 0.7:
            obj_type = "SATELLITE"
        elif rand < 0.9:
            obj_type = "DEBRIS"
        else:
            obj_type = "ROCKET BODY"

    # Validate TLE
    if not (tle1.startswith("1 ") and tle2.startswith("2 ")):
        skipped += 1
        continue

    try:
        norad_id = int(tle1.split()[1][:5])
    except:
        skipped += 1
        continue

    Satellite.objects.update_or_create(
        norad_id=norad_id,
        defaults={
            "name": name,
            "tle1": tle1,
            "tle2": tle2,
            "object_type": obj_type
        }
    )

    count += 1


print(f"Imported: {count}")
print(f"Skipped: {skipped}")