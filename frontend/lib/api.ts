/**
 * Thin API client. The backend URL comes from NEXT_PUBLIC_API_URL
 * (see .env.example) and defaults to the local dev backend.
 */

<<<<<<< HEAD
import type { Catalog, Mission, PlanResponse } from "./types";
import { trainTotals } from "./train";
=======
import type { Mission, PlanResponse } from "./types";
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function post<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error(
      `Can't reach the OpenBalloon API at ${API_URL}. ` +
      `Is the backend running? (docker compose up, or: cd backend && uvicorn app.main:app --reload)`
    );
  }
  if (!res.ok) {
    const detail = await res.json().catch(() => null);
    throw new Error(
      typeof detail?.detail === "string"
        ? detail.detail
        : `API error ${res.status}`
    );
  }
  return res.json();
}

<<<<<<< HEAD
/**
 * Run the balloon calculator + flight predictor for a mission design.
 * The vehicle (balloon, parachute, payload mass, probe contents) is derived
 * entirely from the flight train built in the Train Builder; the mission
 * form only supplies launch conditions.
 */
export function planMission(m: Mission, catalog: Catalog): Promise<PlanResponse> {
  const t = trainTotals(m.train, catalog);
  if (!t.balloon) return Promise.reject(new Error("The train has no balloon."));
  if (!t.parachute)
    return Promise.reject(new Error("Add a parachute to the train before simulating."));
  if (t.boxes.length === 0)
    return Promise.reject(new Error("Add a payload box to the train before simulating."));

  const primary = t.boxes[0];
  return post<PlanResponse>("/api/plan", {
    calculate: {
      balloon_type: t.balloon.balloonType,
      gas_type: t.balloon.gasType,
      payload_mass_kg: Math.max(0.05, t.payloadKg),
      parachute_type: t.parachute.parachuteType,
=======
/** Run the balloon calculator + flight predictor for a mission design. */
export function planMission(m: Mission): Promise<PlanResponse> {
  return post<PlanResponse>("/api/plan", {
    calculate: {
      balloon_type: m.balloonType,
      gas_type: m.gasType,
      payload_mass_kg: m.payloadMassKg,
      parachute_type: m.parachuteType,
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
      target_ascent_rate_m_s: m.targetAscentRate,
    },
    launch_lat: m.launchLat,
    launch_lon: m.launchLon,
    wind_speed_m_s: m.windSpeed,
    wind_direction_deg: m.windDirection,
<<<<<<< HEAD
    probe: {
      components: primary.components,
      battery_id: primary.batteryId,
      battery_count: primary.batteryCount,
      enclosure_id: primary.enclosureId,
    },
    extra_payload_mass_kg: t.extraKg,
  });
}

/** The probe designer's parts catalog. */
export async function getCatalog(): Promise<Catalog> {
  const res = await fetch(`${API_URL}/api/components`);
  if (!res.ok) throw new Error("Couldn't load the component catalog.");
  return res.json();
}

=======
  });
}

>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
export async function apiIsUp(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}
