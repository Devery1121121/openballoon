"use client";

/** Wraps MissionMap in next/dynamic so Leaflet never runs on the server. */

import dynamic from "next/dynamic";
import type { Prediction } from "@/lib/types";

const MissionMap = dynamic(() => import("./MissionMap"), {
  ssr: false,
  loading: () => <div className="map-placeholder">loading map…</div>,
});

interface Props {
  launchLat: number;
  launchLon: number;
  prediction: Prediction | null;
}

export default function MapCard({ launchLat, launchLon, prediction }: Props) {
  return (
    <div className="card">
      <h2>Flight map</h2>
      <div className="map-shell">
        <MissionMap launchLat={launchLat} launchLon={launchLon} prediction={prediction} />
      </div>
      {!prediction && (
        <p className="note">Run a simulation to draw the predicted path and landing zone.</p>
      )}
    </div>
  );
}
