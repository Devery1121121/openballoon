"""
OpenBalloon API - FastAPI backend.

Endpoints (all JSON):
  GET  /health                      liveness check
  GET  /api/reference               balloon / gas / parachute option tables
  POST /api/calculate               balloon calculator
  POST /api/predict                 flight path prediction (constant-wind MVP)
  POST /api/plan                    calculate + predict in one call

Run locally:  uvicorn app.main:app --reload --port 8000
Interactive docs: http://localhost:8000/docs
"""

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

<<<<<<< HEAD
from app.models.schemas import (
    CalculateRequest, PredictRequest, MissionPlanRequest, ProbeRequest,
)
from app.physics import balloon as balloon_calc
from app.physics import predictor
from app.physics import probe as probe_analyzer
from app.data.balloons import BALLOONS, PARACHUTES, GASES, PAYLOAD_LIMITS_KG
from app.data.components import COMPONENTS, BATTERIES, ENCLOSURES, RIGGING_MASS_G
=======
from app.models.schemas import CalculateRequest, PredictRequest, MissionPlanRequest
from app.physics import balloon as balloon_calc
from app.physics import predictor
from app.data.balloons import BALLOONS, PARACHUTES, GASES, PAYLOAD_LIMITS_KG
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

app = FastAPI(
    title="OpenBalloon API",
    version="0.1.0",
    description="Simulation backend for high-altitude balloon mission planning.",
)

# Allow the Next.js dev server (and anything set via env) to call the API.
origins = os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in origins],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    return {"status": "ok", "service": "openballoon-api", "version": "0.1.0"}


@app.get("/api/reference")
def reference():
    """Option tables the frontend uses to populate dropdowns."""
    return {
        "balloons": BALLOONS,
        "payload_limits_kg": PAYLOAD_LIMITS_KG,
        "parachutes": PARACHUTES,
        "gases": GASES,
    }


<<<<<<< HEAD
@app.get("/api/components")
def components():
    """Probe designer catalog: components, batteries, enclosures."""
    return {
        "components": COMPONENTS,
        "batteries": BATTERIES,
        "enclosures": ENCLOSURES,
        "rigging_mass_g": RIGGING_MASS_G,
    }


@app.post("/api/probe/analyze")
def analyze_probe(req: ProbeRequest):
    """Standalone probe analysis (mass/power/cost budgets + readiness grade)."""
    try:
        result = probe_analyzer.analyze(
            components=req.components,
            battery_id=req.battery_id,
            battery_count=req.battery_count,
            enclosure_id=req.enclosure_id,
            required_endurance_h=req.required_endurance_h,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    return result.to_dict()


=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
@app.post("/api/calculate")
def calculate(req: CalculateRequest):
    try:
        result = balloon_calc.calculate(
            balloon_type=req.balloon_type,
            gas_type=req.gas_type,
            payload_mass_kg=req.payload_mass_kg,
            parachute_type=req.parachute_type,
            target_ascent_rate_m_s=req.target_ascent_rate_m_s,
            gas_price_per_m3=req.gas_price_per_m3,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    return result.to_dict()


@app.post("/api/predict")
def predict(req: PredictRequest):
    try:
        result = predictor.predict(
            launch_lat=req.launch_lat,
            launch_lon=req.launch_lon,
            burst_altitude_m=req.burst_altitude_m,
            ascent_rate_m_s=req.ascent_rate_m_s,
            descent_time_min=req.descent_time_min,
            wind_speed_m_s=req.wind_speed_m_s,
            wind_direction_deg=req.wind_direction_deg,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
    return result.to_dict()


@app.post("/api/plan")
def plan(req: MissionPlanRequest):
<<<<<<< HEAD
    """
    Convenience endpoint: calculator -> predictor, in one call.
    If a probe design is attached, the probe's total mass replaces the
    payload mass, and the probe is analyzed against the REAL predicted
    flight time (plus a 25% recovery margin).
    """
    try:
        payload_kg = req.calculate.payload_mass_kg
        probe_result = None

        # First pass with the probe's mass (if any) to get flight times.
        if req.probe is not None:
            pre = probe_analyzer.analyze(
                components=req.probe.components,
                battery_id=req.probe.battery_id,
                battery_count=req.probe.battery_count,
                enclosure_id=req.probe.enclosure_id,
            )
            payload_kg = pre.total_mass_kg + req.extra_payload_mass_kg

        calc = balloon_calc.calculate(
            balloon_type=req.calculate.balloon_type,
            gas_type=req.calculate.gas_type,
            payload_mass_kg=payload_kg,
=======
    """Convenience endpoint: run the calculator, then feed it into the predictor."""
    try:
        calc = balloon_calc.calculate(
            balloon_type=req.calculate.balloon_type,
            gas_type=req.calculate.gas_type,
            payload_mass_kg=req.calculate.payload_mass_kg,
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
            parachute_type=req.calculate.parachute_type,
            target_ascent_rate_m_s=req.calculate.target_ascent_rate_m_s,
            gas_price_per_m3=req.calculate.gas_price_per_m3,
        )
<<<<<<< HEAD

        # Re-analyze the probe against the actual flight time + 25% margin,
        # so "battery dies before landing" warnings use real numbers.
        if req.probe is not None:
            required_h = calc.total_flight_time_min / 60.0 * 1.25
            probe_result = probe_analyzer.analyze(
                components=req.probe.components,
                battery_id=req.probe.battery_id,
                battery_count=req.probe.battery_count,
                enclosure_id=req.probe.enclosure_id,
                required_endurance_h=max(required_h, 1.0),
            )

=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
        pred = predictor.predict(
            launch_lat=req.launch_lat,
            launch_lon=req.launch_lon,
            burst_altitude_m=calc.burst_altitude_m,
            ascent_rate_m_s=calc.ascent_rate_m_s,
            descent_time_min=calc.descent_time_min,
            wind_speed_m_s=req.wind_speed_m_s,
            wind_direction_deg=req.wind_direction_deg,
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc))
<<<<<<< HEAD

    return {
        "calculation": calc.to_dict(),
        "prediction": pred.to_dict(),
        "probe_analysis": probe_result.to_dict() if probe_result else None,
    }
=======
    return {"calculation": calc.to_dict(), "prediction": pred.to_dict()}
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
