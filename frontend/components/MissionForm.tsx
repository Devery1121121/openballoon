"use client";

/**
<<<<<<< HEAD
 * Launch conditions form. The vehicle itself (balloon, parachute, payload)
 * is designed in the Train Builder above; this form covers everything about
 * WHERE and WHEN you fly it. Fully controlled by the parent.
 */

import type { Mission } from "@/lib/types";
=======
 * Mission designer form. Fully controlled: the parent owns the Mission
 * object and passes an onChange patcher down.
 */

import type { Mission } from "@/lib/types";
import { BALLOON_OPTIONS, PARACHUTE_OPTIONS } from "@/lib/types";
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

interface Props {
  mission: Mission;
  onChange: (patch: Partial<Mission>) => void;
  onRun: () => void;
  running: boolean;
}

export default function MissionForm({ mission, onChange, onRun, running }: Props) {
  const num = (v: string) => (v === "" ? 0 : Number(v));

  return (
    <div className="card">
<<<<<<< HEAD
      <h2>Launch conditions</h2>
=======
      <h2>Mission designer</h2>
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

      <div className="field">
        <label htmlFor="name">Mission name</label>
        <input id="name" value={mission.name}
          onChange={(e) => onChange({ name: e.target.value })} />
      </div>

      <div className="field">
        <label htmlFor="site">Launch site</label>
        <input id="site" value={mission.launchSite} placeholder="e.g. School field, Cambridge"
          onChange={(e) => onChange({ launchSite: e.target.value })} />
      </div>

      <div className="row2">
        <div className="field">
          <label htmlFor="lat">Latitude</label>
          <input id="lat" type="number" step="0.0001" value={mission.launchLat}
            onChange={(e) => onChange({ launchLat: num(e.target.value) })} />
        </div>
        <div className="field">
          <label htmlFor="lon">Longitude</label>
          <input id="lon" type="number" step="0.0001" value={mission.launchLon}
            onChange={(e) => onChange({ launchLon: num(e.target.value) })} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="dt">Launch date &amp; time</label>
        <input id="dt" type="datetime-local" value={mission.launchDateTime}
          onChange={(e) => onChange({ launchDateTime: e.target.value })} />
      </div>

<<<<<<< HEAD
=======
      <div className="row2">
        <div className="field">
          <label htmlFor="balloon">Balloon</label>
          <select id="balloon" value={mission.balloonType}
            onChange={(e) => onChange({ balloonType: e.target.value })}>
            {BALLOON_OPTIONS.map((b) => <option key={b} value={b}>{b} latex</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="gas">Lift gas</label>
          <select id="gas" value={mission.gasType}
            onChange={(e) => onChange({ gasType: e.target.value as Mission["gasType"] })}>
            <option value="helium">Helium</option>
            <option value="hydrogen">Hydrogen</option>
          </select>
        </div>
      </div>

      <div className="row2">
        <div className="field">
          <label htmlFor="mass">Payload mass (kg)</label>
          <input id="mass" type="number" step="0.05" min="0.05" max="10"
            value={mission.payloadMassKg}
            onChange={(e) => onChange({ payloadMassKg: num(e.target.value) })} />
        </div>
        <div className="field">
          <label htmlFor="chute">Parachute</label>
          <select id="chute" value={mission.parachuteType}
            onChange={(e) => onChange({ parachuteType: e.target.value })}>
            {PARACHUTE_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
        </div>
      </div>

>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
      <div className="field">
        <label htmlFor="ascent">Target ascent rate (m/s) — typical: 4–6</label>
        <input id="ascent" type="number" step="0.5" min="1" max="8"
          value={mission.targetAscentRate}
          onChange={(e) => onChange({ targetAscentRate: num(e.target.value) })} />
      </div>

      <div className="row2">
        <div className="field">
          <label htmlFor="ws">Avg wind speed (m/s)</label>
          <input id="ws" type="number" step="1" min="0" max="80" value={mission.windSpeed}
            onChange={(e) => onChange({ windSpeed: num(e.target.value) })} />
        </div>
        <div className="field">
          <label htmlFor="wd">Wind from (°)</label>
          <input id="wd" type="number" step="5" min="0" max="355" value={mission.windDirection}
            onChange={(e) => onChange({ windDirection: num(e.target.value) })} />
        </div>
      </div>

      <div className="field">
        <label htmlFor="notes">Notes</label>
        <textarea id="notes" rows={2} value={mission.notes}
          placeholder="Payload contents, team, frequencies…"
          onChange={(e) => onChange({ notes: e.target.value })} />
      </div>

      <button className="primary" style={{ width: "100%" }} onClick={onRun} disabled={running}>
        {running ? "Simulating…" : "Run simulation"}
      </button>
      <p className="note">
        Wind here is a single average vector — fine for planning. Full wind-profile
        prediction lands in v0.3.
      </p>
    </div>
  );
}
