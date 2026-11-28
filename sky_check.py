#!/usr/bin/env python3
"""sky_check.py — what's the plane over me right now?

Asks a free live flight feed (adsb.lol) for every aircraft near a spot,
works out how far away each one is, and prints the nearest first.

Needs: Python 3 and internet. Nothing to install.
Run it:  python3 sky_check.py

Change LAT / LON to your own spot, RADIUS_KM to how far out to look.
The feed is free with no account and no key. (adsb.fi is the same idea;
this script uses adsb.lol because that is the one that answered.)
"""

import datetime
import json
import math
import urllib.request

# --- your location: Amherst, NH (latitude, longitude) ---
LAT = 42.8936
LON = -71.6243
RADIUS_KM = 50  # search radius, kilometres (50 km is about 31 miles)

# --- the live feed: free, no account, no key ---
URL = f"https://api.adsb.lol/v2/lat/{LAT}/lon/{LON}/dist/{RADIUS_KM}"

# Short names for aircraft types the feed reports (add your own as you meet them)
TYPES = {
    "A306": "Airbus A300-600",
    "B752": "Boeing 757-200",
    "B38M": "Boeing 737 MAX 8",
    "B39M": "Boeing 737 MAX 9",
    "A21N": "Airbus A321neo",
    "CRJ9": "Bombardier CRJ-900",
    "E75L": "Embraer 175",
    "B772": "Boeing 777-200",
    "BCS3": "Airbus A220-300",
    "P212": "Tecnam P2012 Traveller",
}


def haversine_miles(lat1, lon1, lat2, lon2):
    """Distance between two lat/lon points, in miles.

    The haversine formula: it works out the distance between two points
    on a sphere (the Earth) from their latitudes and longitudes.
    """
    radius = 3958.8  # Earth radius in miles
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(a))


def bearing(lat1, lon1, lat2, lon2):
    """Direction from point 1 to point 2, in degrees (0 = north)."""
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dl = math.radians(lon2 - lon1)
    y = math.sin(dl) * math.cos(p2)
    x = math.cos(p1) * math.sin(p2) - math.sin(p1) * math.cos(p2) * math.cos(dl)
    return (math.degrees(math.atan2(y, x)) + 360) % 360


def compass(degrees):
    """Turn a bearing in degrees into N, NE, E, SE, and so on."""
    points = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
    return points[round(degrees / 45) % 8]


def main():
    print(f"Asking {URL} ...")
    try:
        with urllib.request.urlopen(URL, timeout=25) as response:
            data = json.load(response)
    except Exception as exc:  # feed down, no internet, anything like that
        print(f"Could not reach the feed: {exc}")
        print("Check the internet connection and try again.")
        return

    # The feed stamps the snapshot in milliseconds since 1970-01-01.
    now = data.get("now", 0)
    stamp = datetime.datetime.fromtimestamp(now / 1000).strftime("%I:%M:%S %p")
    planes = data.get("ac", [])
    print(f"Snapshot at {stamp} — {len(planes)} aircraft within {RADIUS_KM} km\n")

    rows = []
    for plane in planes:
        lat, lon = plane.get("lat"), plane.get("lon")
        if lat is None or lon is None:
            continue  # no position reported, so we cannot place it
        dist = haversine_miles(LAT, LON, lat, lon)
        rows.append((dist, plane))
    rows.sort(key=lambda row: row[0])

    print(f"{'DIST':>7} {'DIR':>4}  {'FLIGHT':8}  {'TAIL':7}  {'TYPE':24} {'ALT':>7} {'SPD':>6}  {'HEADING':>7}")
    for dist, p in rows[:10]:
        code = str(p.get("t", "")).strip()
        name = TYPES.get(code, code or "?")
        direction = compass(bearing(LAT, LON, p["lat"], p["lon"]))
        print(
            f"{dist:6.1f}m {direction:>4}  "
            f"{str(p.get('flight', '')).strip() or '?':8}  "
            f"{str(p.get('r', '?')):7}  "
            f"{name:24} "
            f"{str(p.get('alt_baro', '?')):>7} "
            f"{str(p.get('gs', '?')):>6}  "
            f"{str(p.get('track', '?')):>7}"
        )
    print("\nALT is feet, SPD is knots (1 knot is about 1.15 mph),")
    print("HEADING is the compass direction the plane is travelling.")


if __name__ == "__main__":
    main()
