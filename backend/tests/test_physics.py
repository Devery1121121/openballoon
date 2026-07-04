"""Sanity tests for the physics engine. Run with:  pytest"""

import pytest

from app.physics.atmosphere import atmosphere_at, altitude_for_density
from app.physics.balloon import calculate
from app.physics.predictor import predict


def test_isa_sea_level():
    a = atmosphere_at(0)
    assert abs(a.temperature_k - 288.15) < 0.01
    assert abs(a.pressure_pa - 101325) < 1
    assert abs(a.density_kg_m3 - 1.225) < 0.001


def test_isa_tropopause():
    a = atmosphere_at(11000)
    assert abs(a.temperature_k - 216.65) < 0.1
    assert abs(a.pressure_pa - 22632) < 50


def test_density_inversion_roundtrip():
    for h in (0, 5000, 15000, 30000):
        assert abs(altitude_for_density(atmosphere_at(h).density_kg_m3) - h) < 5


def test_typical_mission_is_realistic():
    r = calculate("1000g", "helium", payload_mass_kg=1.2)
    assert 2.5 < r.launch_volume_m3 < 4.5       # ~3.3 m^3 expected
    assert 27000 < r.burst_altitude_m < 34000   # ~30-31 km expected
    assert 4.5 < r.ascent_rate_m_s <= 5.5
    assert r.payload_within_limit


def test_hydrogen_lifts_more_and_warns():
    he = calculate("1000g", "helium", 1.2)
    h2 = calculate("1000g", "hydrogen", 1.2)
    assert h2.launch_volume_m3 < he.launch_volume_m3
    assert any("flammable" in w.lower() for w in h2.warnings)


def test_overloaded_balloon_warns():
    r = calculate("350g", "helium", payload_mass_kg=1.5, target_ascent_rate_m_s=3.0)
    assert not r.payload_within_limit


def test_impossible_mission_raises():
    with pytest.raises(ValueError):
        calculate("200g", "helium", payload_mass_kg=15.0)


def test_prediction_drifts_downwind():
    # Westerly wind (from 270) should push the balloon east (lon increases).
    p = predict(52.0, 0.0, 30000, 5.0, 60.0, wind_speed_m_s=10, wind_direction_deg=270)
    assert p.landing_point["lon"] > 0.0
    assert p.uncertainty_radius_km >= 5.0
    assert p.path[0]["altitude_m"] == 0
    assert p.burst_point["altitude_m"] == 30000
