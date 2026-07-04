"use client";

/**
 * Pre-flight safety checklist (MVP, static). Regulations differ by country —
 * this prompts the right questions, it does not replace them. In the UK see
 * CAA CAP 736 / apply for a NOTAM via the CAA; in the US see FAA FAR Part 101.
 */

import { useState } from "react";

const ITEMS = [
  "Aviation authority contacted and permission / NOTAM in place (UK: CAA; US: FAA Part 101)",
  "Launch site owner's permission obtained",
  "Launch window checked against airspace, airports and flight paths",
  "Payload total mass verified on scales and within balloon limits",
  "Parachute attached, packed and deployment path clear",
  "Radar reflector fitted if required by your regulations",
  "Tracking tested end-to-end (GPS lock + telemetry received on the ground)",
  "Batteries fully charged; cold-rated for -50 °C at altitude",
  "Line strengths checked (breakable link rules if applicable)",
  "Predicted landing zone reviewed: away from towns, motorways, water, airports",
  "Recovery team briefed with maps, charged phones and landowner-contact plan",
  "Abort criteria agreed (wind limit, cloud, prediction drifting to unsafe zone)",
  "Hydrogen only: outdoor fill, grounding strap, no ignition sources, trained lead",
];

export default function SafetyChecklist() {
  const [checked, setChecked] = useState<boolean[]>(ITEMS.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <div className="card">
      <h2>Safety checklist — {done}/{ITEMS.length}</h2>
      {ITEMS.map((item, i) => (
        <label className="check" key={item}>
          <input
            type="checkbox"
            checked={checked[i]}
            onChange={() =>
              setChecked((c) => c.map((v, j) => (j === i ? !v : v)))
            }
          />
          <span>{item}</span>
        </label>
      ))}
      <p className="note">
        This checklist is a prompt, not legal advice. Rules vary by country —
        always confirm current requirements with your aviation authority.
      </p>
    </div>
  );
}
