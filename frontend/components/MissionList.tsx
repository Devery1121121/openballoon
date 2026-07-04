"use client";

/** Local mission archive: load, delete, export (.json), import. */

import { useRef } from "react";
import type { Mission } from "@/lib/types";
import { exportMission, parseMissionFile } from "@/lib/storage";

interface Props {
  missions: Mission[];
  onLoad: (m: Mission) => void;
  onDelete: (id: string) => void;
  onImport: (m: Mission) => void;
  onError: (msg: string) => void;
}

export default function MissionList({ missions, onLoad, onDelete, onImport, onError }: Props) {
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      onImport(parseMissionFile(await file.text()));
    } catch (err) {
      onError(err instanceof Error ? err.message : "Import failed.");
    }
    e.target.value = ""; // allow re-importing the same file
  }

  return (
    <div className="card">
      <h2>Saved missions</h2>
      {missions.length === 0 && (
        <p className="note">
          Nothing saved yet. Design a mission and press Save — missions live in
          this browser and can be exported as shareable files.
        </p>
      )}
      {missions.map((m) => (
        <div className="mission-item" key={m.id}>
          <div>
            <div className="m-name">{m.name}</div>
            <div className="m-meta">
              {m.balloonType} · {m.gasType} · {m.payloadMassKg} kg ·{" "}
              {new Date(m.updatedAt).toLocaleDateString()}
            </div>
          </div>
          <div className="spacer" />
          <button className="small" onClick={() => onLoad(m)}>Open</button>
          <button className="small" onClick={() => exportMission(m)}>Export</button>
          <button className="small" onClick={() => onDelete(m.id)}>Delete</button>
        </div>
      ))}
      <div className="btn-row" style={{ marginTop: 10 }}>
        <button className="small" onClick={() => fileInput.current?.click()}>
          Import mission file…
        </button>
        <input ref={fileInput} type="file" accept=".json" hidden onChange={handleFile} />
      </div>
    </div>
  );
}
