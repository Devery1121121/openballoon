"""
Balloon calculator: fill volume, free lift, ascent rate, burst altitude,
descent rate and gas cost.

Model (deliberately simple and transparent for v0.1):

1. Lift.  A gas volume V displaces air, so gross lift force is
       F_gross = V * (rho_air - rho_gas) * g
   "Neck lift" is what a scale under the balloon neck would read:
       neck_lift = gross_lift_mass - balloon_mass
   "Free lift" is what's left after hanging the payload:
       free_lift = neck_lift - payload_mass

2. Ascent rate.  At terminal ascent the free-lift force balances drag:
       free_lift * g = 0.5 * rho_air * Cd * A * v^2
   where A is the balloon's cross-section. The ratio of free-lift force
   to drag stays roughly constant with altitude (both scale with air
   density), so ascent rate is treated as constant - a well-known and
   surprisingly good approximation for latex balloons.

3. Burst altitude.  The balloon expands as pressure drops, keeping the
   internal gas near ambient pressure/temperature, so
       V(h) ~= V_launch * rho_air(0) / rho_air(h)
   Burst happens when V(h) reaches the burst-diameter volume. We invert
   the ISA model to find that altitude.

These match the approach of the well-known CUSF burst calculator.
"""

from dataclasses import dataclass, asdict
import math

from app.physics.atmosphere import density_at, altitude_for_density
from app.data.balloons import (
    BALLOONS, PARACHUTES, GASES, PAYLOAD_LIMITS_KG, BALLOON_DRAG_COEFFICIENT,
)

G = 9.80665
RHO_AIR_SL = 1.225  # sea-level ISA air density, kg/m^3


@dataclass
class BalloonResult:
    # inputs echoed back
    balloon_type: str
    gas_type: str
    payload_mass_kg: float
    target_ascent_rate_m_s: float
    # outputs
    launch_volume_m3: float
    launch_diameter_m: float
    neck_lift_kg: float
    free_lift_kg: float
    ascent_rate_m_s: float
    burst_altitude_m: float
    burst_diameter_m: float
    time_to_burst_min: float
    descent_rate_sea_level_m_s: float
    descent_time_min: float
    total_flight_time_min: float
    gas_cost_estimate: float
    payload_limit_kg: float
    payload_within_limit: bool
    warnings: list

    def to_dict(self) -> dict:
        return asdict(self)


def _sphere_volume(diameter_m: float) -> float:
    return (4.0 / 3.0) * math.pi * (diameter_m / 2.0) ** 3


def _sphere_diameter(volume_m3: float) -> float:
    return 2.0 * (3.0 * volume_m3 / (4.0 * math.pi)) ** (1.0 / 3.0)


def _ascent_rate(volume_m3: float, payload_kg: float, balloon_kg: float,
                 rho_gas: float) -> float:
    """Terminal ascent rate (m/s) for a given launch volume. Negative lift -> 0."""
    gross_lift_kg = volume_m3 * (RHO_AIR_SL - rho_gas)
    free_lift_kg = gross_lift_kg - balloon_kg - payload_kg
    if free_lift_kg <= 0:
        return 0.0
    radius = _sphere_diameter(volume_m3) / 2.0
    area = math.pi * radius ** 2
    force = free_lift_kg * G
    return math.sqrt(2.0 * force / (RHO_AIR_SL * BALLOON_DRAG_COEFFICIENT * area))


def _descent_profile(payload_kg: float, chute_key: str) -> tuple[float, float]:
    """
    Return (sea-level descent rate m/s, descent time from `burst` minutes)
    -- descent time is filled in by caller via integrate_descent().
    """
    chute = PARACHUTES[chute_key]
    area = math.pi * (chute["diameter_m"] / 2.0) ** 2
    v_sl = math.sqrt(2.0 * payload_kg * G / (RHO_AIR_SL * chute["cd"] * area))
    return v_sl, area


def integrate_descent(burst_altitude_m: float, payload_kg: float,
                      chute_key: str, step_m: float = 250.0) -> tuple[float, float]:
    """
    Integrate descent from burst altitude to ground.
    Descent rate at altitude h: v(h) = v_sl * sqrt(rho_sl / rho(h)).
    Returns (sea-level descent rate m/s, descent time seconds).
    """
    v_sl, _ = _descent_profile(payload_kg, chute_key)
    t = 0.0
    h = burst_altitude_m
    while h > 0:
        dh = min(step_m, h)
        rho = density_at(h - dh / 2.0)
        v = v_sl * math.sqrt(RHO_AIR_SL / rho)
        t += dh / v
        h -= dh
    return v_sl, t


def calculate(
    balloon_type: str,
    gas_type: str,
    payload_mass_kg: float,
    parachute_type: str = "medium_1.2m",
    target_ascent_rate_m_s: float = 5.0,
    gas_price_per_m3: float | None = None,
) -> BalloonResult:
    """
    Solve for the launch fill that achieves the target ascent rate,
    then derive everything else. Raises ValueError on bad inputs.
    """
    if balloon_type not in BALLOONS:
        raise ValueError(f"Unknown balloon type '{balloon_type}'. Options: {list(BALLOONS)}")
    if gas_type not in GASES:
        raise ValueError(f"Unknown gas '{gas_type}'. Options: {list(GASES)}")
    if parachute_type not in PARACHUTES:
        raise ValueError(f"Unknown parachute '{parachute_type}'. Options: {list(PARACHUTES)}")
    if payload_mass_kg <= 0:
        raise ValueError("Payload mass must be positive.")
    if not (1.0 <= target_ascent_rate_m_s <= 8.0):
        raise ValueError("Target ascent rate should be between 1 and 8 m/s (typical: 4-6).")

    balloon = BALLOONS[balloon_type]
    gas = GASES[gas_type]
    rho_gas = gas["density_kg_m3"]
    balloon_kg = balloon["mass_kg"]
    burst_volume = _sphere_volume(balloon["burst_diameter_m"])

    # --- Solve launch volume for target ascent rate (bisection) ------------
    # Minimum volume that gives positive free lift:
    v_min = (balloon_kg + payload_mass_kg) / (RHO_AIR_SL - rho_gas) + 1e-6
    v_max = burst_volume  # can't launch bigger than burst volume
    if _ascent_rate(v_max, payload_mass_kg, balloon_kg, rho_gas) < target_ascent_rate_m_s:
        raise ValueError(
            "This balloon cannot reach the target ascent rate with that payload. "
            "Choose a bigger balloon, a lighter payload, or a slower ascent."
        )
    lo, hi = v_min, v_max
    for _ in range(80):
        mid = (lo + hi) / 2.0
        if _ascent_rate(mid, payload_mass_kg, balloon_kg, rho_gas) < target_ascent_rate_m_s:
            lo = mid
        else:
            hi = mid
    launch_volume = (lo + hi) / 2.0

    # --- Lift figures -------------------------------------------------------
    gross_lift_kg = launch_volume * (RHO_AIR_SL - rho_gas)
    neck_lift_kg = gross_lift_kg - balloon_kg
    free_lift_kg = neck_lift_kg - payload_mass_kg
    ascent_rate = _ascent_rate(launch_volume, payload_mass_kg, balloon_kg, rho_gas)

    # --- Burst altitude -----------------------------------------------------
    density_at_burst = RHO_AIR_SL * (launch_volume / burst_volume)
    burst_altitude = altitude_for_density(density_at_burst)
    time_to_burst_s = burst_altitude / ascent_rate

    # --- Descent ------------------------------------------------------------
    descent_v_sl, descent_time_s = integrate_descent(
        burst_altitude, payload_mass_kg, parachute_type
    )

    # --- Cost & limits --------------------------------------------------------
    price = gas_price_per_m3 if gas_price_per_m3 is not None else gas["default_price_per_m3"]
    gas_cost = launch_volume * price
    payload_limit = PAYLOAD_LIMITS_KG[balloon_type]

    warnings = []
    if payload_mass_kg > payload_limit:
        warnings.append(
            f"Payload ({payload_mass_kg:.2f} kg) exceeds the recommended limit "
            f"of {payload_limit:.2f} kg for a {balloon_type} balloon."
        )
    if gas_type == "hydrogen":
        warnings.append(
            "Hydrogen is flammable. Fill outdoors, ground all equipment, no ignition "
            "sources, and follow your national safety guidance."
        )
    if descent_v_sl > 7.0:
        warnings.append(
            f"Sea-level descent rate is {descent_v_sl:.1f} m/s - consider a larger "
            "parachute (aim for 4-6 m/s at the ground)."
        )
    if burst_altitude < 15000:
        warnings.append(
            "Predicted burst below 15 km. A slower ascent rate or bigger balloon "
            "will get you higher."
        )

    return BalloonResult(
        balloon_type=balloon_type,
        gas_type=gas_type,
        payload_mass_kg=round(payload_mass_kg, 3),
        target_ascent_rate_m_s=target_ascent_rate_m_s,
        launch_volume_m3=round(launch_volume, 3),
        launch_diameter_m=round(_sphere_diameter(launch_volume), 2),
        neck_lift_kg=round(neck_lift_kg, 3),
        free_lift_kg=round(free_lift_kg, 3),
        ascent_rate_m_s=round(ascent_rate, 2),
        burst_altitude_m=round(burst_altitude),
        burst_diameter_m=BALLOONS[balloon_type]["burst_diameter_m"],
        time_to_burst_min=round(time_to_burst_s / 60.0, 1),
        descent_rate_sea_level_m_s=round(descent_v_sl, 2),
        descent_time_min=round(descent_time_s / 60.0, 1),
        total_flight_time_min=round((time_to_burst_s + descent_time_s) / 60.0, 1),
        gas_cost_estimate=round(gas_cost, 2),
        payload_limit_kg=payload_limit,
        payload_within_limit=payload_mass_kg <= payload_limit,
        warnings=warnings,
    )
