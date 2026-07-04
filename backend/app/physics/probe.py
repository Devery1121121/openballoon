"""
Probe analyzer: turns a parts list into mass/power/cost budgets, a battery
endurance estimate, warnings, and a Flight Readiness Grade.

The grade (A-E) works like a launch director's gut check. A probe starts
with 100 points and loses them for missing redundancy, thin power margins,
cold-fragile batteries without heating, overstuffed boxes, and so on. It's
opinionated on purpose - the reasons list explains every deduction so
students learn *why*, not just *what*.
"""

from dataclasses import dataclass, asdict, field

from app.data.components import (
    COMPONENTS, BATTERIES, ENCLOSURES, RIGGING_MASS_G,
)


@dataclass
class ProbeAnalysis:
    total_mass_kg: float
    mass_breakdown: dict          # {"components": g, "batteries": g, "enclosure": g, "rigging": g}
    total_draw_ma: float
    battery_capacity_mah_cold: float
    endurance_h: float | None     # None if nothing draws power
    required_endurance_h: float
    power_margin_pct: float | None
    total_cost_gbp: float
    component_count: int
    enclosure_capacity: int
    readiness_grade: str          # A-E
    readiness_score: int          # 0-100
    grade_reasons: list = field(default_factory=list)
    warnings: list = field(default_factory=list)

    def to_dict(self) -> dict:
        return asdict(self)


def analyze(
    components: dict[str, int],
    battery_id: str,
    battery_count: int,
    enclosure_id: str,
    required_endurance_h: float = 4.0,
) -> ProbeAnalysis:
    """
    components: {component_id: quantity}. Raises ValueError on unknown ids.
    required_endurance_h: expected flight time + margin (the /api/plan
    endpoint passes the real predicted flight time; standalone default 4 h).
    """
    for cid in components:
        if cid not in COMPONENTS:
            raise ValueError(f"Unknown component '{cid}'.")
    if battery_id not in BATTERIES:
        raise ValueError(f"Unknown battery '{battery_id}'. Options: {list(BATTERIES)}")
    if enclosure_id not in ENCLOSURES:
        raise ValueError(f"Unknown enclosure '{enclosure_id}'. Options: {list(ENCLOSURES)}")
    if not (1 <= battery_count <= 24):
        raise ValueError("Battery count must be between 1 and 24.")

    battery = BATTERIES[battery_id]
    enclosure = ENCLOSURES[enclosure_id]
    counts = {cid: qty for cid, qty in components.items() if qty > 0}

    # ---- Budgets -----------------------------------------------------------
    comp_mass = sum(COMPONENTS[c]["mass_g"] * q for c, q in counts.items())
    batt_mass = battery["mass_g"] * battery_count
    total_mass_g = comp_mass + batt_mass + enclosure["mass_g"] + RIGGING_MASS_G

    total_draw = sum(
        COMPONENTS[c]["draw_ma"] * q
        for c, q in counts.items()
        if not COMPONENTS[c].get("self_powered")
    )
    capacity_cold = battery["capacity_mah"] * battery_count * battery["cold_factor"]
    endurance_h = (capacity_cold / total_draw) if total_draw > 0 else None
    power_margin = (
        (endurance_h / required_endurance_h - 1.0) * 100.0
        if endurance_h is not None else None
    )

    total_cost = (
        sum(COMPONENTS[c]["cost_gbp"] * q for c, q in counts.items())
        + battery["cost_gbp"] * battery_count
        + enclosure["cost_gbp"]
    )
    n_components = sum(counts.values())

    # ---- Warnings + readiness scoring ---------------------------------------
    warnings: list[str] = []
    reasons: list[str] = []
    score = 100

    trackers = [c for c in counts if COMPONENTS[c]["category"] == "tracker"]
    real_trackers = [t for t in trackers if t != "gsm_tracker"]

    if not trackers:
        score -= 45
        warnings.append("No tracker on board - you will lose this probe. Add at least one.")
        reasons.append("-45: no tracker at all")
    elif not real_trackers:
        score -= 30
        warnings.append(
            "GSM tracker only: it can't report from altitude and needs phone signal "
            "on the ground. Add a radio or satellite tracker."
        )
        reasons.append("-30: only a GSM tracker (backup-grade)")
    elif len(trackers) == 1:
        score -= 12
        reasons.append("-12: single tracker, no redundancy (one loose wire = lost probe)")
    else:
        reasons.append("+0: tracker redundancy - good")

    if "aprs_tracker" in counts:
        warnings.append(
            "APRS requires an amateur radio licence, and airborne APRS is not "
            "permitted in some countries (including the UK). Check your rules."
        )

    if endurance_h is not None:
        if endurance_h < required_endurance_h:
            score -= 25
            warnings.append(
                f"Battery endurance ({endurance_h:.1f} h) is less than the required "
                f"{required_endurance_h:.1f} h. Add batteries or shed load - a probe "
                "that goes silent before landing is a lost probe."
            )
            reasons.append("-25: battery dies before the flight ends")
        elif power_margin is not None and power_margin < 50:
            score -= 10
            reasons.append(f"-10: thin power margin ({power_margin:.0f}% - aim for 100%+)")
        else:
            reasons.append(f"+0: healthy power margin ({power_margin:.0f}%)")
    elif n_components:
        warnings.append("Nothing draws bus power - check you actually added a tracker.")

    if battery["cold_factor"] < 0.6 and "hand_warmer" not in counts:
        score -= 12
        warnings.append(
            f"{battery['name']} loses ~{round((1 - battery['cold_factor']) * 100)}% of its "
            "capacity at stratospheric temperatures. Add hand warmers or switch to "
            "lithium primary cells (AA lithium)."
        )
        reasons.append("-12: cold-fragile battery with no heating")

    if n_components > enclosure["fits_components"]:
        score -= 10
        warnings.append(
            f"{n_components} components won't fit comfortably in the "
            f"{enclosure['name']} (space for ~{enclosure['fits_components']}). "
            "Use a bigger box or trim the manifest."
        )
        reasons.append("-10: overstuffed enclosure")

    if "radar_reflector" not in counts:
        score -= 5
        reasons.append("-5: no radar reflector (required/recommended by several authorities)")
    recovery_aids = [c for c in counts if COMPONENTS[c]["category"] == "recovery" and c != "radar_reflector"]
    if not recovery_aids:
        score -= 5
        reasons.append("-5: no buzzer or strobe - ground searches take longer")

    for cam in ("action_cam", "cam_360"):
        if cam in counts:
            own = COMPONENTS[cam]["own_endurance_h"]
            if own < required_endurance_h:
                warnings.append(
                    f"{COMPONENTS[cam]['name']} records ~{own} h on its internal battery - "
                    f"shorter than the {required_endurance_h:.1f} h flight. It will miss the "
                    "landing (most people accept this; an external USB pack fixes it)."
                )

    if total_mass_g > 2500:
        score -= 8
        reasons.append("-8: very heavy probe (>2.5 kg) - needs a big balloon and lots of gas")

    score = max(0, min(100, score))
    grade = "A" if score >= 90 else "B" if score >= 75 else "C" if score >= 55 else "D" if score >= 35 else "E"

    return ProbeAnalysis(
        total_mass_kg=round(total_mass_g / 1000.0, 3),
        mass_breakdown={
            "components_g": comp_mass,
            "batteries_g": batt_mass,
            "enclosure_g": enclosure["mass_g"],
            "rigging_g": RIGGING_MASS_G,
        },
        total_draw_ma=total_draw,
        battery_capacity_mah_cold=round(capacity_cold),
        endurance_h=round(endurance_h, 1) if endurance_h is not None else None,
        required_endurance_h=round(required_endurance_h, 1),
        power_margin_pct=round(power_margin) if power_margin is not None else None,
        total_cost_gbp=round(total_cost, 2),
        component_count=n_components,
        enclosure_capacity=enclosure["fits_components"],
        readiness_grade=grade,
        readiness_score=score,
        grade_reasons=reasons,
        warnings=warnings,
    )
