/**
 * Local mission archive (MVP): saves missions in the browser's localStorage
 * and supports export/import as .json files — the shareable "mission file"
 * format. Cloud sync arrives with accounts in v0.3 (see docs/ROADMAP.md).
 */

import type { Mission } from "./types";
<<<<<<< HEAD
import { newTrain, trainFromLegacy } from "./train";
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

const KEY = "openballoon.missions.v1";

export function listMissions(): Mission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Mission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMission(mission: Mission): Mission[] {
  const missions = listMissions();
  const idx = missions.findIndex((m) => m.id === mission.id);
  const updated = { ...mission, updatedAt: new Date().toISOString() };
  if (idx >= 0) missions[idx] = updated;
  else missions.unshift(updated);
  window.localStorage.setItem(KEY, JSON.stringify(missions));
  return missions;
}

export function deleteMission(id: string): Mission[] {
  const missions = listMissions().filter((m) => m.id !== id);
  window.localStorage.setItem(KEY, JSON.stringify(missions));
  return missions;
}

/** Download a mission as a shareable .json file. */
export function exportMission(mission: Mission): void {
  const blob = new Blob([JSON.stringify(mission, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${mission.name.replace(/[^a-z0-9-_]+/gi, "_")}.openballoon.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Parse an uploaded mission file. Throws with a friendly message if invalid. */
export function parseMissionFile(text: string): Mission {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("That file isn't valid JSON.");
  }
<<<<<<< HEAD
  const m = data as Partial<Mission> & { schemaVersion?: number };
  if (![1, 2, 3].includes(m.schemaVersion ?? 0) || typeof m.name !== "string" ||
      typeof m.launchLat !== "number" || typeof m.balloonType !== "string") {
    throw new Error("That file doesn't look like an OpenBalloon mission file.");
  }
  // Migrate older files: v1 (plain mass) and v2 (probe) both become a
  // flight train. A fresh id keeps imports from overwriting anything.
  const legacy = m as Mission;
  const train =
    m.schemaVersion === 3 && Array.isArray(legacy.train) && legacy.train.length
      ? legacy.train
      : legacy.balloonType
        ? trainFromLegacy(
            legacy.balloonType, legacy.gasType, legacy.parachuteType, legacy.probe ?? null,
          )
        : newTrain();
  return {
    ...legacy,
    train,
    schemaVersion: 3,
    id: crypto.randomUUID(),
  };
=======
  const m = data as Partial<Mission>;
  if (m.schemaVersion !== 1 || typeof m.name !== "string" ||
      typeof m.launchLat !== "number" || typeof m.balloonType !== "string") {
    throw new Error("That file doesn't look like an OpenBalloon mission file.");
  }
  // Give the import a fresh id so it never overwrites an existing mission.
  return { ...(m as Mission), id: crypto.randomUUID() };
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
}
