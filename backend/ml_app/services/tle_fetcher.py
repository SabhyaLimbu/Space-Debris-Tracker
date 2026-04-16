"""
ml_app/services/tle_fetcher.py

Previously fetched live from CelesTrak — replaced with local DB lookup.
No internet requests are made here.
"""

import django
from backend.models import Satellite


def fetch_cosmos_debris(limit=200):
    """
    Returns Cosmos-2251 debris TLE data from the local database.
    Falls back to any DEBRIS objects if no Cosmos entries exist.
    """
    qs = Satellite.objects.filter(
        name__icontains="COSMOS 2251"
    ).values("name", "tle1", "tle2")[:limit]

    if not qs.exists():
        qs = Satellite.objects.filter(
            object_type="DEBRIS"
        ).values("name", "tle1", "tle2")[:limit]

    return [
        {"name": s["name"], "tle1": s["tle1"], "tle2": s["tle2"], "type": "debris"}
        for s in qs
    ]