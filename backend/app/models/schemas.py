"""Pydantic schemas: the API contract between frontend and backend."""

from pydantic import BaseModel, Field


class CalculateRequest(BaseModel):
    balloon_type: str = Field(..., examples=["1000g"])
    gas_type: str = Field(..., examples=["helium"])
    payload_mass_kg: float = Field(..., gt=0, le=10, examples=[1.2])
    parachute_type: str = Field("medium_1.2m")
    target_ascent_rate_m_s: float = Field(5.0, ge=1.0, le=8.0)
    gas_price_per_m3: float | None = Field(None, ge=0)


class PredictRequest(BaseModel):
    launch_lat: float = Field(..., ge=-90, le=90)
    launch_lon: float = Field(..., ge=-180, le=180)
    burst_altitude_m: float = Field(..., gt=0, le=47000)
    ascent_rate_m_s: float = Field(..., gt=0, le=10)
    descent_time_min: float = Field(..., gt=0)
    wind_speed_m_s: float = Field(10.0, ge=0, le=80)
    wind_direction_deg: float = Field(270.0, ge=0, lt=360)


<<<<<<< HEAD
class ProbeRequest(BaseModel):
    """A probe design: component quantities + power system + enclosure."""
    components: dict[str, int] = Field(default_factory=dict, examples=[{"lora_tracker": 1, "bme280": 1}])
    battery_id: str = Field("aa_lithium")
    battery_count: int = Field(4, ge=1, le=24)
    enclosure_id: str = Field("foam_medium")
    required_endurance_h: float = Field(4.0, gt=0, le=48)


class MissionPlanRequest(BaseModel):
    """One-shot endpoint: calculate + predict (+ probe analysis) in a single call."""
=======
class MissionPlanRequest(BaseModel):
    """One-shot endpoint: calculate + predict in a single call."""
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
    calculate: CalculateRequest
    launch_lat: float = Field(..., ge=-90, le=90)
    launch_lon: float = Field(..., ge=-180, le=180)
    wind_speed_m_s: float = Field(10.0, ge=0, le=80)
    wind_direction_deg: float = Field(270.0, ge=0, lt=360)
<<<<<<< HEAD
    # Optional: if a probe design is attached, its total mass REPLACES
    # calculate.payload_mass_kg and the response gains `probe_analysis`
    # with endurance checked against the real predicted flight time.
    probe: ProbeRequest | None = None
    # Mass flown alongside the analyzed box: lines, parachute, extra boxes.
    # Added to the probe mass when computing total payload (train builder).
    extra_payload_mass_kg: float = Field(0.0, ge=0, le=10)
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
