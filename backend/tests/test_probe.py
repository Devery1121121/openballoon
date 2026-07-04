"""Tests for the probe designer / analyzer. Run with:  pytest"""

import pytest

from app.physics.probe import analyze


def solid_probe(**overrides):
    base = dict(
        components={
            "lora_tracker": 1, "gsm_tracker": 1, "bme280": 1,
            "radar_reflector": 1, "buzzer": 1, "hand_warmer": 2,
        },
        battery_id="aa_lithium",
        battery_count=6,
        enclosure_id="foam_medium",
        required_endurance_h=4.0,
    )
    base.update(overrides)
    return analyze(**base)


def test_solid_probe_grades_well():
    r = solid_probe()
    assert r.readiness_grade in ("A", "B")
    assert r.endurance_h > r.required_endurance_h
    assert r.total_mass_kg > 0.3
    assert not any("lose this probe" in w for w in r.warnings)


def test_no_tracker_is_heavily_penalized():
    r = analyze({"bme280": 1}, "aa_lithium", 4, "foam_small")
    assert r.readiness_grade in ("D", "E")
    assert any("tracker" in w.lower() for w in r.warnings)


def test_gsm_only_warns():
    r = analyze({"gsm_tracker": 1}, "aa_lithium", 4, "foam_small")
    assert any("GSM" in w for w in r.warnings)


def test_underpowered_probe_warns():
    # Big draw, tiny battery -> endurance below requirement.
    r = analyze(
        {"lora_tracker": 1, "pi_cam": 1, "co2_sensor": 1},
        "aaa_lithium", 1, "foam_medium", required_endurance_h=6.0,
    )
    assert r.endurance_h < r.required_endurance_h
    assert any("endurance" in w.lower() for w in r.warnings)


def test_cold_fragile_battery_without_warmer_warns():
    r = analyze({"lora_tracker": 1}, "lipo_pouch", 2, "foam_small")
    assert any("capacity" in w.lower() for w in r.warnings)
    # ...and hand warmers fix it:
    r2 = analyze({"lora_tracker": 1, "hand_warmer": 2}, "lipo_pouch", 2, "foam_small")
    assert not any("hand warmer" in w.lower() for w in r2.warnings)


def test_self_powered_camera_excluded_from_bus():
    without = analyze({"lora_tracker": 1}, "aa_lithium", 4, "foam_medium")
    with_cam = analyze({"lora_tracker": 1, "action_cam": 1}, "aa_lithium", 4, "foam_medium")
    assert with_cam.total_draw_ma == without.total_draw_ma
    assert with_cam.total_mass_kg > without.total_mass_kg


def test_overstuffed_enclosure_warns():
    r = analyze(
        {"lora_tracker": 2, "bme280": 2, "uv_sensor": 2, "imu": 2},
        "aa_lithium", 4, "foam_small",
    )
    assert any("fit" in w.lower() for w in r.warnings)


def test_unknown_component_raises():
    with pytest.raises(ValueError):
        analyze({"flux_capacitor": 1}, "aa_lithium", 4, "foam_small")
