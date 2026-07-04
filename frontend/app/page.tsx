"use client";

/**
 * OpenBalloon MVP — single-page mission planner.
 *
 * Left column:  mission designer form + saved missions.
 * Right column: flight summary, altitude profile, map, safety checklist.
 *
 * Data flow: page owns the Mission object -> "Run simulation" POSTs it to
 * the FastAPI backend (/api/plan) -> results render below. Save/load uses
 * localStorage (lib/storage.ts). No login needed: this IS demo mode.
 */

import { useEffect, useState } from "react";
<<<<<<< HEAD
import type { Catalog, Mission, PlanResponse } from "@/lib/types";
import { newMission } from "@/lib/types";
import type { Train } from "@/lib/train";
import { trainTotals } from "@/lib/train";
import { planMission, apiIsUp, getCatalog } from "@/lib/api";
=======
import type { Mission, PlanResponse } from "@/lib/types";
import { newMission } from "@/lib/types";
import { planMission, apiIsUp } from "@/lib/api";
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
import { listMissions, saveMission, deleteMission } from "@/lib/storage";

import MissionForm from "@/components/MissionForm";
import ResultsPanel from "@/components/ResultsPanel";
import AltitudeChart from "@/components/AltitudeChart";
import MapCard from "@/components/MapCard";
import MissionList from "@/components/MissionList";
import SafetyChecklist from "@/components/SafetyChecklist";
<<<<<<< HEAD
import TrainBuilder from "@/components/TrainBuilder";
import ProbeReport from "@/components/ProbeReport";
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

export default function Home() {
  const [mission, setMission] = useState<Mission>(newMission);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [plan, setPlan] = useState<PlanResponse | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiUp, setApiUp] = useState<boolean | null>(null);
<<<<<<< HEAD
  const [catalog, setCatalog] = useState<Catalog | null>(null);

  useEffect(() => {
    setMissions(listMissions());
    apiIsUp().then((up) => {
      setApiUp(up);
      if (up) getCatalog().then(setCatalog).catch(() => {});
    });
=======

  useEffect(() => {
    setMissions(listMissions());
    apiIsUp().then(setApiUp);
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
  }, []);

  const patch = (p: Partial<Mission>) => setMission((m) => ({ ...m, ...p }));

<<<<<<< HEAD
  /** The builder edited the train: keep the flat vehicle fields in sync so
   *  saved files and old tooling still see sensible values. */
  function patchTrain(train: Train) {
    setMission((m) => {
      const flat: Partial<Mission> = {};
      if (catalog) {
        const t = trainTotals(train, catalog);
        if (t.balloon) {
          flat.balloonType = t.balloon.balloonType;
          flat.gasType = t.balloon.gasType;
        }
        if (t.parachute) flat.parachuteType = t.parachute.parachuteType;
        flat.payloadMassKg = t.payloadKg;
      }
      return { ...m, ...flat, train };
    });
  }

  async function run() {
    if (!catalog) {
      setError("Component catalog not loaded yet — is the backend running?");
      return;
    }
    setRunning(true);
    setError(null);
    try {
      setPlan(await planMission(mission, catalog));
=======
  async function run() {
    setRunning(true);
    setError(null);
    try {
      setPlan(await planMission(mission));
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
    } catch (err) {
      setPlan(null);
      setError(err instanceof Error ? err.message : "Simulation failed.");
    } finally {
      setRunning(false);
    }
  }

  function save() {
    setMissions(saveMission(mission));
  }

  return (
    <>
      <header className="topbar">
        <div className="wordmark">Open<span>Balloon</span></div>
        <div className="tag">v0.1 · mission planner</div>
        <div className="api-status">
          <span className={`dot ${apiUp ? "up" : "down"}`} />
          {apiUp === null ? "checking API…" : apiUp ? "API connected" : "API offline"}
        </div>
      </header>

<<<<<<< HEAD
      {catalog && (
        <div className="builder-wrap">
          <TrainBuilder train={mission.train} catalog={catalog} onChange={patchTrain} />
        </div>
      )}

=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
      <main className="layout">
        <div>
          <MissionForm mission={mission} onChange={patch} onRun={run} running={running} />
          <div className="card">
            <h2>This mission</h2>
            <div className="btn-row">
              <button onClick={save}>Save mission</button>
              <button onClick={() => { setMission(newMission()); setPlan(null); }}>
                New mission
              </button>
            </div>
          </div>
          <MissionList
            missions={missions}
            onLoad={(m) => { setMission(m); setPlan(null); }}
            onDelete={(id) => setMissions(deleteMission(id))}
            onImport={(m) => { setMissions(saveMission(m)); setMission(m); }}
            onError={setError}
          />
        </div>

        <div>
          {error && <div className="error" style={{ marginBottom: 14 }}>{error}</div>}
          {plan ? (
            <>
              <ResultsPanel calc={plan.calculation} prediction={plan.prediction} />
<<<<<<< HEAD
              {plan.probe_analysis && <ProbeReport analysis={plan.probe_analysis} />}
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
              <AltitudeChart path={plan.prediction.path} />
            </>
          ) : (
            <div className="card">
              <h2>Flight summary</h2>
              <p className="note">
                Set up your mission on the left and press <b>Run simulation</b> to see
                helium fill, free lift, burst altitude, flight times and the predicted
                landing zone.
              </p>
            </div>
          )}
          <MapCard
            launchLat={mission.launchLat}
            launchLon={mission.launchLon}
            prediction={plan?.prediction ?? null}
          />
          <SafetyChecklist />
        </div>
      </main>
    </>
  );
}
