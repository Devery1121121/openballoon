/**
 * Shared types. These mirror the FastAPI schemas in
 * backend/app/models/schemas.py — keep the two in sync.
 */

export type GasType = "helium" | "hydrogen";

<<<<<<< HEAD
/** A probe design: what's inside the payload box. */
export interface Probe {
  components: Record<string, number>; // component id -> quantity
  batteryId: string;
  batteryCount: number;
  enclosureId: string;
}

/* ---- Probe designer catalog (served by GET /api/components) ---- */
export interface CatalogComponent {
  name: string;
  category: "tracker" | "sensor" | "camera" | "recovery" | "thermal";
  mass_g: number;
  draw_ma: number;
  cost_gbp: number;
  blurb: string;
  self_powered?: boolean;
  own_endurance_h?: number;
}
export interface CatalogBattery {
  name: string;
  mass_g: number;
  capacity_mah: number;
  cold_factor: number;
  cost_gbp: number;
  blurb: string;
}
export interface CatalogEnclosure {
  name: string;
  mass_g: number;
  cost_gbp: number;
  fits_components: number;
  blurb: string;
}
export interface Catalog {
  components: Record<string, CatalogComponent>;
  batteries: Record<string, CatalogBattery>;
  enclosures: Record<string, CatalogEnclosure>;
  rigging_mass_g: number;
}

export interface ProbeAnalysis {
  total_mass_kg: number;
  mass_breakdown: {
    components_g: number;
    batteries_g: number;
    enclosure_g: number;
    rigging_g: number;
  };
  total_draw_ma: number;
  battery_capacity_mah_cold: number;
  endurance_h: number | null;
  required_endurance_h: number;
  power_margin_pct: number | null;
  total_cost_gbp: number;
  component_count: number;
  enclosure_capacity: number;
  readiness_grade: "A" | "B" | "C" | "D" | "E";
  readiness_score: number;
  grade_reasons: string[];
  warnings: string[];
}

/** Everything the user designs. This is also the save-file format (v1). */
import type { Train } from "./train";

export interface Mission {
  id: string;
  schemaVersion: 3;
=======
/** Everything the user designs. This is also the save-file format (v1). */
export interface Mission {
  id: string;
  schemaVersion: 1;
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
  name: string;
  launchSite: string;
  launchLat: number;
  launchLon: number;
  launchDateTime: string; // ISO string
  payloadMassKg: number;
  balloonType: string;
  gasType: GasType;
  parachuteType: string;
  targetAscentRate: number; // m/s
  windSpeed: number;        // m/s, average — MVP constant-wind model
  windDirection: number;    // degrees, direction wind blows FROM
<<<<<<< HEAD
  train: Train;             // the flight train designed in the builder
  probe?: Probe | null;     // legacy (schema v2) - migrated into train on import
  useProbeMass?: boolean;   // legacy (schema v2)
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface CalcResult {
  balloon_type: string;
  gas_type: string;
  payload_mass_kg: number;
  target_ascent_rate_m_s: number;
  launch_volume_m3: number;
  launch_diameter_m: number;
  neck_lift_kg: number;
  free_lift_kg: number;
  ascent_rate_m_s: number;
  burst_altitude_m: number;
  burst_diameter_m: number;
  time_to_burst_min: number;
  descent_rate_sea_level_m_s: number;
  descent_time_min: number;
  total_flight_time_min: number;
  gas_cost_estimate: number;
  payload_limit_kg: number;
  payload_within_limit: boolean;
  warnings: string[];
}

export interface PathPoint {
  lat: number;
  lon: number;
  altitude_m: number;
  t_min: number;
}

export interface Prediction {
  path: PathPoint[];
  burst_point: { lat: number; lon: number; altitude_m: number };
  landing_point: { lat: number; lon: number };
  uncertainty_radius_km: number;
  ascent_drift_km: number;
  descent_drift_km: number;
  notes: string[];
}

export interface PlanResponse {
  calculation: CalcResult;
  prediction: Prediction;
<<<<<<< HEAD
  probe_analysis: ProbeAnalysis | null;
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
}

export const BALLOON_OPTIONS = [
  "200g", "350g", "600g", "800g", "1000g", "1200g", "1600g", "2000g", "3000g",
] as const;

export const PARACHUTE_OPTIONS = [
  { value: "small_0.9m", label: "Small — 0.9 m" },
  { value: "medium_1.2m", label: "Medium — 1.2 m" },
  { value: "large_1.5m", label: "Large — 1.5 m" },
  { value: "xl_2.0m", label: "XL — 2.0 m" },
] as const;

<<<<<<< HEAD
import { newTrain } from "./train";

=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
export function newMission(): Mission {
  const now = new Date();
  return {
    id: crypto.randomUUID(),
<<<<<<< HEAD
    schemaVersion: 3,
=======
    schemaVersion: 1,
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
    name: "New mission",
    launchSite: "Cambridge, UK",
    launchLat: 52.2053,
    launchLon: 0.1218,
    launchDateTime: now.toISOString().slice(0, 16),
    payloadMassKg: 1.2,
    balloonType: "1000g",
    gasType: "helium",
    parachuteType: "medium_1.2m",
    targetAscentRate: 5.0,
    windSpeed: 10,
    windDirection: 270,
<<<<<<< HEAD
    train: newTrain(),
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
    notes: "",
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
  };
}
<<<<<<< HEAD

export function newProbe(): Probe {
  return {
    components: { lora_tracker: 1, bme280: 1, radar_reflector: 1 },
    batteryId: "aa_lithium",
    batteryCount: 4,
    enclosureId: "foam_medium",
  };
}

/** Client-side mirror of the backend budget sums, for instant gauges. */
export function probeTotals(probe: Probe, catalog: Catalog) {
  let massG = catalog.rigging_mass_g;
  let drawMa = 0;
  let costGbp = 0;
  let count = 0;
  for (const [id, qty] of Object.entries(probe.components)) {
    const c = catalog.components[id];
    if (!c || qty <= 0) continue;
    massG += c.mass_g * qty;
    costGbp += c.cost_gbp * qty;
    count += qty;
    if (!c.self_powered) drawMa += c.draw_ma * qty;
  }
  const bat = catalog.batteries[probe.batteryId];
  const enc = catalog.enclosures[probe.enclosureId];
  if (bat) {
    massG += bat.mass_g * probe.batteryCount;
    costGbp += bat.cost_gbp * probe.batteryCount;
  }
  if (enc) {
    massG += enc.mass_g;
    costGbp += enc.cost_gbp;
  }
  const capacityCold = bat ? bat.capacity_mah * probe.batteryCount * bat.cold_factor : 0;
  const enduranceH = drawMa > 0 ? capacityCold / drawMa : null;
  return {
    massKg: massG / 1000,
    drawMa,
    costGbp,
    count,
    enduranceH,
    fits: enc?.fits_components ?? 0,
  };
}
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
