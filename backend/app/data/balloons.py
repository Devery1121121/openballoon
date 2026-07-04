"""
Reference data for common latex sounding balloons and parachutes.

Burst diameters are typical published figures for Hwoyee/Kaymont-class
balloons. Real balloons vary batch to batch: treat results as estimates
and always plan recovery with margin.
"""

BALLOONS = {
    # key: (balloon mass kg, typical burst diameter m)
    "200g":  {"mass_kg": 0.200, "burst_diameter_m": 3.00},
    "350g":  {"mass_kg": 0.350, "burst_diameter_m": 4.12},
    "600g":  {"mass_kg": 0.600, "burst_diameter_m": 6.02},
    "800g":  {"mass_kg": 0.800, "burst_diameter_m": 7.00},
    "1000g": {"mass_kg": 1.000, "burst_diameter_m": 7.86},
    "1200g": {"mass_kg": 1.200, "burst_diameter_m": 8.63},
    "1600g": {"mass_kg": 1.600, "burst_diameter_m": 9.44},
    "2000g": {"mass_kg": 2.000, "burst_diameter_m": 10.54},
    "3000g": {"mass_kg": 3.000, "burst_diameter_m": 13.00},
}

# Rough recommended payload ceiling per balloon (kg). Above this, ascent
# performance and burst altitude fall off sharply and line loads grow.
PAYLOAD_LIMITS_KG = {
    "200g": 0.30, "350g": 0.50, "600g": 1.00, "800g": 1.30,
    "1000g": 1.60, "1200g": 2.00, "1600g": 2.50, "2000g": 3.00, "3000g": 4.00,
}

PARACHUTES = {
    # Flat circular chutes, drag coefficient ~1.5 referenced to canopy area
    "small_0.9m":  {"diameter_m": 0.9, "cd": 1.5},
    "medium_1.2m": {"diameter_m": 1.2, "cd": 1.5},
    "large_1.5m":  {"diameter_m": 1.5, "cd": 1.5},
    "xl_2.0m":     {"diameter_m": 2.0, "cd": 1.5},
}

GASES = {
    # density at sea level ISA (kg/m^3), and a default UK-ish price per m^3
    "helium":   {"density_kg_m3": 0.1786, "default_price_per_m3": 38.0},
    "hydrogen": {"density_kg_m3": 0.0899, "default_price_per_m3": 8.0},
}

BALLOON_DRAG_COEFFICIENT = 0.30  # ascending latex balloon, typical 0.25-0.35
