"use client";

/**
 * Probe report — the launch director's verdict, shown after a simulation.
 * The A–E grade comes from the backend analyzer, with every deduction
 * listed so you can see exactly how to earn the A.
 */

import type { ProbeAnalysis } from "@/lib/types";

const GRADE_COLORS: Record<string, string> = {
  A: "#1c7c4e", B: "#4c9a2a", C: "#a05a00", D: "#c2410c", E: "#b3261e",
};
const GRADE_VERDICTS: Record<string, string> = {
  A: "Flight ready. This probe would pass a launch-director review.",
  B: "Nearly there — one or two easy improvements left.",
  C: "Flyable, but you're accepting real recovery or power risk.",
  D: "Serious gaps. Fix the deductions below before buying gas.",
  E: "Do not fly this. Start with a tracker.",
};

export default function ProbeReport({ analysis }: { analysis: ProbeAnalysis }) {
  const g = analysis.readiness_grade;
  return (
    <div className="card">
      <h2>Probe report — flight readiness</h2>

      <div className="grade-row">
        <div className="grade-badge" style={{ background: GRADE_COLORS[g] }}>
          {g}
        </div>
        <div>
          <div style={{ fontWeight: 700 }}>{analysis.readiness_score}/100</div>
          <div className="note" style={{ marginTop: 2 }}>{GRADE_VERDICTS[g]}</div>
        </div>
      </div>

      <div className="stats" style={{ marginTop: 14 }}>
        <div className="stat">
          <div className="k">All-up mass</div>
          <div className="v">{analysis.total_mass_kg.toFixed(2)} <small>kg</small></div>
        </div>
        <div className="stat">
          <div className="k">Bus draw</div>
          <div className="v">{analysis.total_draw_ma} <small>mA</small></div>
        </div>
        <div className="stat">
          <div className="k">Endurance (cold)</div>
          <div className="v">
            {analysis.endurance_h === null ? "—" :
              analysis.endurance_h > 99 ? ">99" : analysis.endurance_h}{" "}
            <small>h / needs {analysis.required_endurance_h} h</small>
          </div>
        </div>
        <div className="stat">
          <div className="k">Power margin</div>
          <div className="v">
            {analysis.power_margin_pct === null ? "—" : `${analysis.power_margin_pct > 999 ? ">999" : analysis.power_margin_pct}%`}
          </div>
        </div>
        <div className="stat">
          <div className="k">Build cost</div>
          <div className="v">£{Math.round(analysis.total_cost_gbp)}</div>
        </div>
        <div className="stat">
          <div className="k">Box space</div>
          <div className="v">
            {analysis.component_count}/{analysis.enclosure_capacity}
          </div>
        </div>
      </div>

      <div className="mass-bar" aria-hidden="true">
        {(["components_g", "batteries_g", "enclosure_g", "rigging_g"] as const).map((k, i) => {
          const total =
            analysis.mass_breakdown.components_g + analysis.mass_breakdown.batteries_g +
            analysis.mass_breakdown.enclosure_g + analysis.mass_breakdown.rigging_g;
          const pct = total > 0 ? (analysis.mass_breakdown[k] / total) * 100 : 0;
          const colors = ["#2f6fa7", "#132437", "#a05a00", "#5b6b7c"];
          return <span key={k} style={{ width: `${pct}%`, background: colors[i] }} />;
        })}
      </div>
      <p className="note" style={{ marginTop: 4 }}>
        Mass split — <b style={{ color: "#2f6fa7" }}>components</b> ·{" "}
        <b style={{ color: "#132437" }}>batteries</b> ·{" "}
        <b style={{ color: "#a05a00" }}>enclosure</b> ·{" "}
        <b style={{ color: "#5b6b7c" }}>rigging</b>
      </p>

      {analysis.warnings.map((w) => (
        <div className="warning" key={w}>{w}</div>
      ))}

      <details style={{ marginTop: 10 }}>
        <summary style={{ cursor: "pointer", fontSize: 13, color: "#5b6b7c" }}>
          How the grade was scored
        </summary>
        <ul style={{ margin: "8px 0 0", paddingLeft: 18, fontSize: 13 }}>
          {analysis.grade_reasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </details>
    </div>
  );
}
