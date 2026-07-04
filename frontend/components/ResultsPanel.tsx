"use client";

/**
 * Flight summary. The phase strip along the top reads like an instrument
 * tape: launch fill -> ascent -> burst -> descent -> landing, each phase
 * showing its key number.
 */

import type { CalcResult, Prediction } from "@/lib/types";

interface Props {
  calc: CalcResult;
  prediction: Prediction;
}

const fmt = (n: number, digits = 1) =>
  n.toLocaleString(undefined, { maximumFractionDigits: digits });

export default function ResultsPanel({ calc, prediction }: Props) {
  return (
    <div className="card">
      <h2>Flight summary</h2>

      <div className="phase-strip" role="list" aria-label="Flight phases">
        <div className="phase" role="listitem">
          <div className="phase-name">Fill</div>
          <div className="phase-value">{fmt(calc.launch_volume_m3, 2)}</div>
          <div className="phase-unit">m³ {calc.gas_type}</div>
        </div>
        <div className="phase" role="listitem">
          <div className="phase-name">Ascent</div>
          <div className="phase-value">{fmt(calc.ascent_rate_m_s)}</div>
          <div className="phase-unit">m/s · {fmt(calc.time_to_burst_min, 0)} min</div>
        </div>
        <div className="phase burst" role="listitem">
          <div className="phase-name">Burst</div>
          <div className="phase-value">{fmt(calc.burst_altitude_m / 1000)}</div>
          <div className="phase-unit">km altitude</div>
        </div>
        <div className="phase" role="listitem">
          <div className="phase-name">Descent</div>
          <div className="phase-value">{fmt(calc.descent_rate_sea_level_m_s)}</div>
          <div className="phase-unit">m/s at ground · {fmt(calc.descent_time_min, 0)} min</div>
        </div>
        <div className="phase" role="listitem">
          <div className="phase-name">Landing</div>
          <div className="phase-value">
            {fmt(prediction.ascent_drift_km + prediction.descent_drift_km, 0)}
          </div>
          <div className="phase-unit">km downwind ±{prediction.uncertainty_radius_km} km</div>
        </div>
      </div>

      <div className="stats" style={{ marginTop: 14 }}>
        <div className="stat">
          <div className="k">Neck lift</div>
          <div className="v">{fmt(calc.neck_lift_kg, 2)} <small>kg</small></div>
        </div>
        <div className="stat">
          <div className="k">Free lift</div>
          <div className="v">{fmt(calc.free_lift_kg, 2)} <small>kg</small></div>
        </div>
        <div className="stat">
          <div className="k">Launch diameter</div>
          <div className="v">{fmt(calc.launch_diameter_m)} <small>m</small></div>
        </div>
        <div className="stat">
          <div className="k">Total flight time</div>
          <div className="v">{fmt(calc.total_flight_time_min, 0)} <small>min</small></div>
        </div>
        <div className="stat">
          <div className="k">Gas cost estimate</div>
          <div className="v">£{fmt(calc.gas_cost_estimate, 0)}</div>
        </div>
        <div className="stat">
          <div className="k">Payload limit</div>
          <div className="v">
            {fmt(calc.payload_mass_kg, 2)}/{fmt(calc.payload_limit_kg, 1)} <small>kg</small>
          </div>
        </div>
        <div className="stat">
          <div className="k">Predicted landing</div>
          <div className="v" style={{ fontSize: 13 }}>
            {prediction.landing_point.lat.toFixed(4)},{" "}
            {prediction.landing_point.lon.toFixed(4)}
          </div>
        </div>
      </div>

      {calc.warnings.map((w) => (
        <div className="warning" key={w}>{w}</div>
      ))}
      {prediction.notes.map((n) => (
        <p className="note" key={n}>{n}</p>
      ))}
    </div>
  );
}
