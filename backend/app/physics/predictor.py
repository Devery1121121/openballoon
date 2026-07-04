"""
Flight predictor v0.1 - constant-wind drift model.

This MVP predictor assumes one average wind vector for the ascent and one
for the descent (users can read these from a sounding, a forecast site, or
just estimate). It produces:

- a coarse flight path (list of lat/lon/alt points)
- predicted burst point
- predicted landing zone
- an honest uncertainty radius

Roadmap (docs/ROADMAP.md): v0.3 replaces this with real wind-profile data
(GFS via Open-Meteo or the CUSF Tawhiri API) integrated layer by layer.
"""

from dataclasses import dataclass, asdict
import math

EARTH_RADIUS_M = 6_371_000.0


@dataclass
class PredictionResult:
    path: list                 # [{lat, lon, altitude_m, t_min}, ...]
    burst_point: dict          # {lat, lon, altitude_m}
    landing_point: dict        # {lat, lon}
    uncertainty_radius_km: float
    ascent_drift_km: float
    descent_drift_km: float
    notes: list

    def to_dict(self) -> dict:
        return asdict(self)


def _offset(lat: float, lon: float, distance_m: float, bearing_deg: float):
    """Move (lat, lon) by distance along a compass bearing. Great-circle formula."""
    br = math.radians(bearing_deg)
    lat1 = math.radians(lat)
    lon1 = math.radians(lon)
    d = distance_m / EARTH_RADIUS_M
    lat2 = math.asin(
        math.sin(lat1) * math.cos(d) + math.cos(lat1) * math.sin(d) * math.cos(br)
    )
    lon2 = lon1 + math.atan2(
        math.sin(br) * math.sin(d) * math.cos(lat1),
        math.cos(d) - math.sin(lat1) * math.sin(lat2),
    )
    return math.degrees(lat2), math.degrees(lon2)


def predict(
    launch_lat: float,
    launch_lon: float,
    burst_altitude_m: float,
    ascent_rate_m_s: float,
    descent_time_min: float,
    wind_speed_m_s: float = 10.0,
    wind_direction_deg: float = 270.0,  # direction wind blows FROM (met convention)
    descent_wind_factor: float = 0.6,   # lower-level winds are usually weaker
    n_points: int = 24,
) -> PredictionResult:
    if not (-90 <= launch_lat <= 90 and -180 <= launch_lon <= 180):
        raise ValueError("Launch coordinates out of range.")
    if ascent_rate_m_s <= 0:
        raise ValueError("Ascent rate must be positive.")

    # Wind FROM 270 deg (a westerly) pushes the balloon TOWARD 090 deg.
    drift_bearing = (wind_direction_deg + 180.0) % 360.0

    ascent_time_s = burst_altitude_m / ascent_rate_m_s
    descent_time_s = descent_time_min * 60.0

    ascent_drift_m = wind_speed_m_s * ascent_time_s
    descent_drift_m = wind_speed_m_s * descent_wind_factor * descent_time_s

    # Build a coarse path: straight-line drift up, then drift down.
    path = []
    half = n_points // 2
    for i in range(half + 1):
        frac = i / half
        lat, lon = _offset(launch_lat, launch_lon, ascent_drift_m * frac, drift_bearing)
        path.append({
            "lat": round(lat, 5), "lon": round(lon, 5),
            "altitude_m": round(burst_altitude_m * frac),
            "t_min": round(ascent_time_s * frac / 60.0, 1),
        })
    burst_lat, burst_lon = path[-1]["lat"], path[-1]["lon"]
    for i in range(1, half + 1):
        frac = i / half
        lat, lon = _offset(burst_lat, burst_lon, descent_drift_m * frac, drift_bearing)
        path.append({
            "lat": round(lat, 5), "lon": round(lon, 5),
            "altitude_m": round(burst_altitude_m * (1 - frac)),
            "t_min": round((ascent_time_s + descent_time_s * frac) / 60.0, 1),
        })

    landing = path[-1]
    total_drift_km = (ascent_drift_m + descent_drift_m) / 1000.0
    # Honest error bar for a constant-wind model: ~25% of drift, floor 5 km.
    uncertainty_km = max(5.0, 0.25 * total_drift_km)

    return PredictionResult(
        path=path,
        burst_point={"lat": burst_lat, "lon": burst_lon, "altitude_m": round(burst_altitude_m)},
        landing_point={"lat": landing["lat"], "lon": landing["lon"]},
        uncertainty_radius_km=round(uncertainty_km, 1),
        ascent_drift_km=round(ascent_drift_m / 1000.0, 1),
        descent_drift_km=round(descent_drift_m / 1000.0, 1),
        notes=[
            "Constant-wind model: treat as a rough planning estimate only.",
            "For launch-day decisions, run a full wind-profile prediction "
            "(e.g. CUSF/SondeHub predictor) - planned for OpenBalloon v0.3.",
        ],
    )
