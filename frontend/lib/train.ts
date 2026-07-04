/**
 * The flight train — OpenBalloon's equivalent of OpenRocket's rocket.
 *
 * A train is an ordered list of elements, top to bottom:
 *   balloon (always first, exactly one) → line → parachute → line → box(es)
 *
 * The builder (components/TrainBuilder.tsx) renders this to scale, lets you
 * select/edit/reorder elements, and everything below the balloon becomes
 * the payload mass fed to the simulation.
 */

import type { Catalog, GasType, Probe } from "./types";

export type TrainElement =
  | { id: string; kind: "balloon"; balloonType: string; gasType: GasType }
  | { id: string; kind: "line"; lengthM: number }
  | { id: string; kind: "parachute"; parachuteType: string }
  | {
      id: string;
      kind: "box";
      name: string;
      enclosureId: string;
      batteryId: string;
      batteryCount: number;
      components: Record<string, number>;
    };

export type Train = TrainElement[];

/* ---- Reference geometry & masses used only for drawing/totals ---------- */

export const LINE_MASS_G_PER_M = 3; // 2 mm braided nylon

export const PARACHUTE_SPECS: Record<string, { diameterM: number; massG: number }> = {
  "small_0.9m": { diameterM: 0.9, massG: 45 },
  "medium_1.2m": { diameterM: 1.2, massG: 70 },
  "large_1.5m": { diameterM: 1.5, massG: 100 },
  "xl_2.0m": { diameterM: 2.0, massG: 150 },
};

export const ENCLOSURE_SIZE_M: Record<string, number> = {
  foam_small: 0.15,
  foam_medium: 0.25,
  foam_large: 0.35,
};

// Mirror of backend/app/data/balloons.py, used only to draw the balloon
// to scale and estimate its fill size before a simulation has run.
export const BALLOON_SPECS: Record<string, { massKg: number }> = {
  "200g": { massKg: 0.2 }, "350g": { massKg: 0.35 }, "600g": { massKg: 0.6 },
  "800g": { massKg: 0.8 }, "1000g": { massKg: 1.0 }, "1200g": { massKg: 1.2 },
  "1600g": { massKg: 1.6 }, "2000g": { massKg: 2.0 }, "3000g": { massKg: 3.0 },
};

const GAS_DENSITY: Record<GasType, number> = { helium: 0.1786, hydrogen: 0.0899 };
const RHO_AIR = 1.225;
const G = 9.80665;
const CD = 0.3;

/**
 * Approximate launch (fill) diameter for the schematic — same physics as
 * the backend calculator (Archimedes + drag balance at 5 m/s), solved with
 * a coarse bisection. Drawing-quality only; the backend result is truth.
 */
export function estimateLaunchDiameterM(
  balloonType: string,
  gasType: GasType,
  payloadKg: number,
  targetAscent = 5.0,
): number {
  const balloonKg = BALLOON_SPECS[balloonType]?.massKg ?? 1.0;
  const rhoGas = GAS_DENSITY[gasType];
  const ascentFor = (v: number) => {
    const free = v * (RHO_AIR - rhoGas) - balloonKg - payloadKg;
    if (free <= 0) return 0;
    const r = Math.cbrt((3 * v) / (4 * Math.PI));
    return Math.sqrt((2 * free * G) / (RHO_AIR * CD * Math.PI * r * r));
  };
  let lo = (balloonKg + payloadKg) / (RHO_AIR - rhoGas) + 1e-6;
  let hi = 40;
  if (ascentFor(hi) < targetAscent) return 2 * Math.cbrt((3 * hi) / (4 * Math.PI));
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (ascentFor(mid) < targetAscent) lo = mid;
    else hi = mid;
  }
  const v = (lo + hi) / 2;
  return 2 * Math.cbrt((3 * v) / (4 * Math.PI));
}

/* ---- Construction & migration ------------------------------------------ */

const uid = () => crypto.randomUUID();

export function newTrain(): Train {
  return [
    { id: uid(), kind: "balloon", balloonType: "1000g", gasType: "helium" },
    { id: uid(), kind: "line", lengthM: 5 },
    { id: uid(), kind: "parachute", parachuteType: "medium_1.2m" },
    { id: uid(), kind: "line", lengthM: 3 },
    {
      id: uid(), kind: "box", name: "Payload box",
      enclosureId: "foam_medium", batteryId: "aa_lithium", batteryCount: 4,
      components: { lora_tracker: 1, bme280: 1, radar_reflector: 1 },
    },
  ];
}

/** Build a train from a v2 mission's flat fields + probe (import migration). */
export function trainFromLegacy(
  balloonType: string, gasType: GasType, parachuteType: string, probe: Probe | null,
): Train {
  return [
    { id: uid(), kind: "balloon", balloonType, gasType },
    { id: uid(), kind: "line", lengthM: 5 },
    { id: uid(), kind: "parachute", parachuteType },
    { id: uid(), kind: "line", lengthM: 3 },
    {
      id: uid(), kind: "box", name: "Payload box",
      enclosureId: probe?.enclosureId ?? "foam_medium",
      batteryId: probe?.batteryId ?? "aa_lithium",
      batteryCount: probe?.batteryCount ?? 4,
      components: probe?.components ?? {},
    },
  ];
}

/* ---- Totals -------------------------------------------------------------- */

export function boxMassKg(
  box: Extract<TrainElement, { kind: "box" }>, catalog: Catalog,
): number {
  let g = catalog.rigging_mass_g;
  for (const [id, qty] of Object.entries(box.components)) {
    const c = catalog.components[id];
    if (c && qty > 0) g += c.mass_g * qty;
  }
  g += (catalog.batteries[box.batteryId]?.mass_g ?? 0) * box.batteryCount;
  g += catalog.enclosures[box.enclosureId]?.mass_g ?? 0;
  return g / 1000;
}

export interface TrainTotals {
  payloadKg: number;      // everything below the balloon
  firstBoxKg: number;     // mass of the box the analyzer grades
  extraKg: number;        // payloadKg - firstBoxKg (lines, chute, other boxes)
  costGbp: number;        // parts cost of all boxes
  trainLengthM: number;   // balloon knot to bottom of last box
  boxes: Extract<TrainElement, { kind: "box" }>[];
  balloon: Extract<TrainElement, { kind: "balloon" }> | null;
  parachute: Extract<TrainElement, { kind: "parachute" }> | null;
}

export function trainTotals(train: Train, catalog: Catalog): TrainTotals {
  let payloadKg = 0;
  let costGbp = 0;
  let lengthM = 0;
  const boxes: TrainTotals["boxes"] = [];
  let balloon: TrainTotals["balloon"] = null;
  let parachute: TrainTotals["parachute"] = null;

  for (const el of train) {
    if (el.kind === "balloon") { balloon = el; continue; }
    if (el.kind === "line") {
      payloadKg += (el.lengthM * LINE_MASS_G_PER_M) / 1000;
      lengthM += el.lengthM;
    } else if (el.kind === "parachute") {
      if (!parachute) parachute = el;
      payloadKg += (PARACHUTE_SPECS[el.parachuteType]?.massG ?? 70) / 1000;
      lengthM += (PARACHUTE_SPECS[el.parachuteType]?.diameterM ?? 1.2) * 0.6;
    } else if (el.kind === "box") {
      const kg = boxMassKg(el, catalog);
      payloadKg += kg;
      boxes.push(el);
      lengthM += ENCLOSURE_SIZE_M[el.enclosureId] ?? 0.25;
      for (const [id, qty] of Object.entries(el.components)) {
        const c = catalog.components[id];
        if (c && qty > 0) costGbp += c.cost_gbp * qty;
      }
      costGbp += (catalog.batteries[el.batteryId]?.cost_gbp ?? 0) * el.batteryCount;
      costGbp += catalog.enclosures[el.enclosureId]?.cost_gbp ?? 0;
    }
  }
  const firstBoxKg = boxes.length ? boxMassKg(boxes[0], catalog) : 0;
  return {
    payloadKg: Math.round(payloadKg * 1000) / 1000,
    firstBoxKg,
    extraKg: Math.max(0, Math.round((payloadKg - firstBoxKg) * 1000) / 1000),
    costGbp,
    trainLengthM: Math.round(lengthM * 10) / 10,
    boxes,
    balloon,
    parachute,
  };
}

/** Design-rule checks, shown live in the builder. */
export function trainIssues(train: Train): string[] {
  const issues: string[] = [];
  const kinds = train.map((e) => e.kind);
  if (!kinds.includes("parachute")) issues.push("No parachute in the train — add one.");
  if (!kinds.includes("box")) issues.push("No payload box — there's nothing to fly.");
  const chuteIdx = kinds.indexOf("parachute");
  const boxIdx = kinds.indexOf("box");
  if (chuteIdx > -1 && boxIdx > -1 && chuteIdx > boxIdx)
    issues.push("Parachute is below a payload box — it should sit above the boxes so the train hangs under it on descent.");
  if (kinds.filter((k) => k === "parachute").length > 1)
    issues.push("More than one parachute — unusual; the simulator only uses the first.");
  return issues;
}
