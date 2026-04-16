import os
import math
from datetime import datetime, timezone, timedelta

from django.core.management.base import BaseCommand
from backend.models import Satellite


# ─────────────────────────────────────────────────────────────
# FILE SOURCES
# Priority: catalog.txt (full dataset) + optional others
# ─────────────────────────────────────────────────────────────
TLE_SOURCES = [
    ("catalog.txt", "AUTO"),   # FULL dataset (recommended)
    ("active.txt", "PAYLOAD"),
    ("stations.txt", "PAYLOAD"),
    ("debris.txt", "DEBRIS"),
    ("rocket-bodies.txt", "ROCKET BODY"),
    ("rocket_bodies.txt", "ROCKET BODY"),
]


# ─────────────────────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────────────────────

def infer_object_type(name):
    """Infer object type from satellite name."""
    name = name.upper()

    if "DEB" in name:
        return "DEBRIS"
    elif "R/B" in name or "ROCKET" in name:
        return "ROCKET BODY"
    elif "ISS" in name or "STARLINK" in name or "SAT" in name:
        return "PAYLOAD"

    return "UNKNOWN"


def parse_norad(tle1_line):
    try:
        return int(tle1_line[2:7].strip())
    except:
        return None


def parse_inclination(tle2_line):
    try:
        return float(tle2_line[8:16].strip())
    except:
        return None


def parse_mean_motion(tle2_line):
    try:
        return float(tle2_line[52:63].strip())
    except:
        return None


def parse_epoch(tle1_line):
    try:
        epoch_str = tle1_line[18:32].strip()
        year_2d = int(epoch_str[:2])
        year = 2000 + year_2d if year_2d < 57 else 1900 + year_2d
        day_of_year = float(epoch_str[2:])
        return datetime(year, 1, 1, tzinfo=timezone.utc) + timedelta(days=day_of_year - 1)
    except:
        return None


def compute_altitude(mean_motion):
    if not mean_motion or mean_motion <= 0:
        return None

    MU = 398600.4418
    EARTH = 6371.0

    n = mean_motion * 2 * math.pi / 86400
    a = (MU / (n ** 2)) ** (1 / 3)

    return round(a - EARTH)


# ─────────────────────────────────────────────────────────────
# MAIN PARSER
# ─────────────────────────────────────────────────────────────

def parse_tle_file(filepath, default_type):
    records = []

    try:
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            lines = [l.strip() for l in f if l.strip()]
    except FileNotFoundError:
        return records

    i = 0
    while i <= len(lines) - 3:
        name = lines[i]
        tle1 = lines[i + 1]
        tle2 = lines[i + 2]

        if not (tle1.startswith("1 ") and tle2.startswith("2 ")):
            i += 1
            continue

        norad = parse_norad(tle1)
        if not norad:
            i += 3
            continue

        inc = parse_inclination(tle2)
        mean_motion = parse_mean_motion(tle2)

        altitude = compute_altitude(mean_motion)
        period = round(1440 / mean_motion, 2) if mean_motion else None
        epoch = parse_epoch(tle1)

        # AUTO detection for catalog.txt
        object_type = (
            infer_object_type(name)
            if default_type == "AUTO"
            else default_type
        )

        records.append({
            "norad_id": norad,
            "name": name.lstrip("0 ").strip(),
            "object_type": object_type,
            "tle1": tle1,
            "tle2": tle2,
            "inclination": inc,
            "period": period,
            "apogee": altitude,
            "perigee": altitude,
            "epoch": epoch,
            "is_active": object_type == "PAYLOAD",
        })

        i += 3

    return records


# ─────────────────────────────────────────────────────────────
# COMMAND
# ─────────────────────────────────────────────────────────────

class Command(BaseCommand):
    help = "Import TLE files (supports catalog.txt full dataset)"

    def handle(self, *args, **kwargs):

        # FIXED PATH (correct for your project)
        data_dir = os.path.join(os.path.dirname(__file__), "..", "..", "data")
        data_dir = os.path.abspath(data_dir)

        self.stdout.write(f"Looking for TLE files in: {data_dir}")

        total_created = 0
        total_updated = 0
        seen = set()

        for filename, obj_type in TLE_SOURCES:
            filepath = os.path.join(data_dir, filename)

            key = filename.replace("-", "_")
            if key in seen:
                continue

            if not os.path.exists(filepath):
                self.stdout.write(f"  [SKIP] {filename} not found")
                continue

            seen.add(key)

            records = parse_tle_file(filepath, obj_type)

            self.stdout.write(f"  [READ] {filename} → {len(records)} records")

            created = updated = 0

            for rec in records:
                norad = rec.pop("norad_id")

                obj, was_created = Satellite.objects.update_or_create(
                    norad_id=norad,
                    defaults=rec,
                )

                if was_created:
                    created += 1
                else:
                    updated += 1

            self.stdout.write(f"         created={created}  updated={updated}")

            total_created += created
            total_updated += updated

        self.stdout.write(
            self.style.SUCCESS(
                f"\nDone! Total created={total_created}, updated={total_updated}"
            )
        )