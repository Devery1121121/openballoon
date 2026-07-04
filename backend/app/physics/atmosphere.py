"""
International Standard Atmosphere (ISA) model.

Gives temperature, pressure and air density at a given altitude.
Valid from sea level up to 47 km, which comfortably covers every
latex weather balloon flight (typical burst: 20-38 km).

References:
- ISO 2533:1975 / US Standard Atmosphere 1976
"""

from dataclasses import dataclass
import math

G0 = 9.80665          # gravity, m/s^2
R_AIR = 287.05287     # specific gas constant for dry air, J/(kg*K)

# Each layer: (base altitude m, base temperature K, base pressure Pa, lapse rate K/m)
_LAYERS = [
    (0.0,     288.15, 101325.0,   -0.0065),   # Troposphere
    (11000.0, 216.65, 22632.06,    0.0),      # Tropopause
    (20000.0, 216.65, 5474.889,    0.001),    # Stratosphere 1
    (32000.0, 228.65, 868.0187,    0.0028),   # Stratosphere 2
    (47000.0, 270.65, 110.9063,    0.0),      # Stratopause (upper limit)
]


@dataclass
class AtmosphereState:
    altitude_m: float
    temperature_k: float
    pressure_pa: float
    density_kg_m3: float


def atmosphere_at(altitude_m: float) -> AtmosphereState:
    """Return ISA temperature, pressure and density at `altitude_m` (0-47000 m)."""
    h = max(0.0, min(altitude_m, 47000.0))

    # Find the layer the altitude sits in.
    layer = _LAYERS[0]
    for candidate in _LAYERS:
        if h >= candidate[0]:
            layer = candidate
        else:
            break

    h_base, t_base, p_base, lapse = layer
    dh = h - h_base

    if abs(lapse) < 1e-12:
        # Isothermal layer
        temperature = t_base
        pressure = p_base * math.exp(-G0 * dh / (R_AIR * t_base))
    else:
        # Gradient layer
        temperature = t_base + lapse * dh
        pressure = p_base * (temperature / t_base) ** (-G0 / (lapse * R_AIR))

    density = pressure / (R_AIR * temperature)
    return AtmosphereState(h, temperature, pressure, density)


def density_at(altitude_m: float) -> float:
    return atmosphere_at(altitude_m).density_kg_m3


def altitude_for_density(target_density: float) -> float:
    """
    Invert the model: find the altitude where air density equals `target_density`.
    Used to estimate burst altitude (balloon volume grows as density falls).
    Solved by bisection; density decreases monotonically with altitude.
    """
    lo, hi = 0.0, 47000.0
    if target_density >= density_at(lo):
        return 0.0
    if target_density <= density_at(hi):
        return hi
    for _ in range(60):
        mid = (lo + hi) / 2.0
        if density_at(mid) > target_density:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2.0
