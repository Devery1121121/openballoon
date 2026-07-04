"""
Probe component catalog.

Masses, current draws, capacities and prices are typical for real hobbyist
HAB hardware (UKHAS-style trackers, common hobby sensors, action cameras,
Energizer lithium AAs...). Edit or extend freely - the whole probe designer
is driven by this table.

Power model (deliberately simple for v0.2):
  endurance_h = (battery capacity mAh x count x cold_factor) / (total draw mA)
`cold_factor` derates capacity for stratospheric cold (-50 C). Lithium
primary cells (the HAB standard) barely care; Li-ion/LiPo suffer badly.
Components with `self_powered: True` (action cams) run on their own internal
battery: excluded from the bus power budget, but their recording endurance
is checked separately.
"""

COMPONENT_CATEGORIES = ["tracker", "sensor", "camera", "recovery", "thermal"]

COMPONENTS = {
    # ---- Trackers (at least one is non-negotiable) ----------------------
    "lora_tracker": {
        "name": "LoRa GPS tracker", "category": "tracker",
        "mass_g": 45, "draw_ma": 60, "cost_gbp": 35,
        "blurb": "RP2040 + LoRa radio. The modern hobbyist standard; receive with a £25 dongle.",
    },
    "rtty_tracker": {
        "name": "RTTY radio tracker", "category": "tracker",
        "mass_g": 60, "draw_ma": 80, "cost_gbp": 45,
        "blurb": "Classic UKHAS-style 434 MHz telemetry. Battle-tested, decodable by the SondeHub network.",
    },
    "aprs_tracker": {
        "name": "APRS tracker", "category": "tracker",
        "mass_g": 85, "draw_ma": 120, "cost_gbp": 70,
        "blurb": "Uses the amateur-radio APRS network. Requires a ham licence (and isn't legal airborne in some countries, incl. the UK).",
    },
    "sat_tracker": {
        "name": "Satellite backup tracker", "category": "tracker",
        "mass_g": 90, "draw_ma": 40, "cost_gbp": 120,
        "blurb": "SPOT/Iridium-style. Works anywhere with sky view - the recovery insurance policy.",
    },
    "gsm_tracker": {
        "name": "GSM backup tracker", "category": "tracker",
        "mass_g": 55, "draw_ma": 30, "cost_gbp": 20,
        "blurb": "Texts its position after landing. Useless above ~2 km and without phone signal - backup only.",
    },

    # ---- Sensors ---------------------------------------------------------
    "bme280": {
        "name": "Temp / pressure / humidity (BME280)", "category": "sensor",
        "mass_g": 5, "draw_ma": 1, "cost_gbp": 8,
        "blurb": "The classic first science payload. Pressure doubles as a backup altimeter.",
    },
    "ext_thermistor": {
        "name": "External temperature probe", "category": "sensor",
        "mass_g": 10, "draw_ma": 1, "cost_gbp": 4,
        "blurb": "Dangles outside the box to measure true air temp (expect about -55 C at the tropopause).",
    },
    "uv_sensor": {
        "name": "UV index sensor", "category": "sensor",
        "mass_g": 8, "draw_ma": 2, "cost_gbp": 12,
        "blurb": "UV climbs dramatically with altitude - a great classroom dataset.",
    },
    "imu": {
        "name": "IMU (accel + gyro)", "category": "sensor",
        "mass_g": 6, "draw_ma": 4, "cost_gbp": 15,
        "blurb": "Captures spin, swing and the burst jolt. Makes brilliant post-flight plots.",
    },
    "co2_sensor": {
        "name": "CO2 sensor", "category": "sensor",
        "mass_g": 25, "draw_ma": 40, "cost_gbp": 40,
        "blurb": "Atmospheric CO2 profile vs altitude.",
    },
    "geiger": {
        "name": "Geiger counter", "category": "sensor",
        "mass_g": 90, "draw_ma": 25, "cost_gbp": 85,
        "blurb": "Cosmic ray counts rise ~40x by 20 km (the Regener-Pfotzer maximum). Crowd favourite.",
    },
    "ozone_sensor": {
        "name": "Ozone sensor", "category": "sensor",
        "mass_g": 30, "draw_ma": 15, "cost_gbp": 60,
        "blurb": "Sample the bottom of the ozone layer - proper research-grade curiosity.",
    },

    # ---- Cameras (self-powered: run on their own internal battery) ------
    "action_cam": {
        "name": "Action camera", "category": "camera",
        "mass_g": 130, "draw_ma": 0, "cost_gbp": 90,
        "self_powered": True, "own_endurance_h": 2.5,
        "blurb": "The money shot: curvature of the Earth against black sky. ~2.5 h internal battery.",
    },
    "pi_cam": {
        "name": "Raspberry Pi Zero + camera", "category": "camera",
        "mass_g": 65, "draw_ma": 180, "cost_gbp": 45,
        "blurb": "Stills on a schedule, runs off the main battery, can also log sensor data.",
    },
    "cam_360": {
        "name": "360 camera", "category": "camera",
        "mass_g": 180, "draw_ma": 0, "cost_gbp": 250,
        "self_powered": True, "own_endurance_h": 1.5,
        "blurb": "Full-sphere footage of the whole flight. Heavy, hungry, glorious. ~1.5 h internal battery.",
    },

    # ---- Recovery aids ----------------------------------------------------
    "buzzer": {
        "name": "Recovery buzzer", "category": "recovery",
        "mass_g": 10, "draw_ma": 5, "cost_gbp": 3,
        "blurb": "Screams from the middle of a wheat field so you don't have to search it.",
    },
    "led_strobe": {
        "name": "LED strobe", "category": "recovery",
        "mass_g": 15, "draw_ma": 20, "cost_gbp": 6,
        "blurb": "Visible for hundreds of metres at dusk. Cheap insurance.",
    },
    "radar_reflector": {
        "name": "Radar reflector", "category": "recovery",
        "mass_g": 40, "draw_ma": 0, "cost_gbp": 5,
        "blurb": "Foil corner reflector. Required or recommended by several aviation authorities.",
    },

    # ---- Thermal ----------------------------------------------------------
    "hand_warmer": {
        "name": "Chemical hand warmer", "category": "thermal",
        "mass_g": 20, "draw_ma": 0, "cost_gbp": 1,
        "blurb": "The classic HAB trick: keeps batteries and cameras alive at -50 C for ~7 hours.",
    },
}

BATTERIES = {
    "aa_lithium": {
        "name": "AA lithium (Energizer L91)", "mass_g": 15,
        "capacity_mah": 2800, "cold_factor": 0.85, "cost_gbp": 2.5,
        "blurb": "THE high-altitude battery: rated to -40 C, light, reliable. What everyone flies.",
    },
    "aaa_lithium": {
        "name": "AAA lithium", "mass_g": 8,
        "capacity_mah": 1100, "cold_factor": 0.85, "cost_gbp": 2.0,
        "blurb": "For featherweight trackers where every gram counts.",
    },
    "li_ion_18650": {
        "name": "Li-ion 18650 cell", "mass_g": 47,
        "capacity_mah": 3000, "cold_factor": 0.50, "cost_gbp": 6.0,
        "blurb": "Great capacity, terrible in the cold - loses about half its charge. Insulate well.",
    },
    "lipo_pouch": {
        "name": "LiPo pouch 2000 mAh", "mass_g": 40,
        "capacity_mah": 2000, "cold_factor": 0.45, "cost_gbp": 8.0,
        "blurb": "Fine for short flights if kept warm; risky for long ones.",
    },
}

ENCLOSURES = {
    "foam_small": {
        "name": "Small foam box (15 cm)", "mass_g": 60, "cost_gbp": 6,
        "fits_components": 5,
        "blurb": "Polystyrene cube. Fits a tracker, a couple of sensors and batteries.",
    },
    "foam_medium": {
        "name": "Medium foam box (25 cm)", "mass_g": 120, "cost_gbp": 10,
        "fits_components": 9,
        "blurb": "The standard mission box: camera port, room for science.",
    },
    "foam_large": {
        "name": "Large foam box (35 cm)", "mass_g": 200, "cost_gbp": 15,
        "fits_components": 14,
        "blurb": "For multi-experiment or multi-camera flights.",
    },
}

RIGGING_MASS_G = 55  # cord, swivel, zip ties, tape - always along for the ride
