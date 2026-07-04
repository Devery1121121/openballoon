"use client";

/**
 * Flight map: launch marker, predicted path, burst point, landing zone with
 * uncertainty circle. Leaflet touches `window`, so this component must be
 * loaded with next/dynamic and ssr:false — see MapCard.tsx.
 */

import { MapContainer, TileLayer, Marker, Polyline, Circle, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Prediction } from "@/lib/types";

// Leaflet's default marker icons break under bundlers; use inline SVG pins.
function pin(color: string): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<svg width="26" height="36" viewBox="0 0 26 36" xmlns="http://www.w3.org/2000/svg">
      <path d="M13 0C5.8 0 0 5.8 0 13c0 9.7 13 23 13 23s13-13.3 13-23C26 5.8 20.2 0 13 0z" fill="${color}"/>
      <circle cx="13" cy="13" r="5" fill="white"/></svg>`,
    iconSize: [26, 36],
    iconAnchor: [13, 36],
    popupAnchor: [0, -32],
  });
}
const launchPin = pin("#132437");
const burstPin = pin("#f4541d");
const landPin = pin("#1c7c4e");

interface Props {
  launchLat: number;
  launchLon: number;
  prediction: Prediction | null;
}

export default function MissionMap({ launchLat, launchLon, prediction }: Props) {
  const center: [number, number] = prediction
    ? [
        (launchLat + prediction.landing_point.lat) / 2,
        (launchLon + prediction.landing_point.lon) / 2,
      ]
    : [launchLat, launchLon];

  return (
    <MapContainer
      key={`${center[0].toFixed(3)},${center[1].toFixed(3)}`} // re-center on new prediction
      center={center}
      zoom={prediction ? 9 : 11}
      style={{ height: "100%", width: "100%" }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker position={[launchLat, launchLon]} icon={launchPin}>
        <Popup>Launch site</Popup>
      </Marker>

      {prediction && (
        <>
          <Polyline
            positions={prediction.path.map((p) => [p.lat, p.lon])}
            pathOptions={{ color: "#2f6fa7", weight: 3, dashArray: "6 6" }}
          />
          <Marker
            position={[prediction.burst_point.lat, prediction.burst_point.lon]}
            icon={burstPin}
          >
            <Popup>
              Predicted burst<br />
              {(prediction.burst_point.altitude_m / 1000).toFixed(1)} km
            </Popup>
          </Marker>
          <Marker
            position={[prediction.landing_point.lat, prediction.landing_point.lon]}
            icon={landPin}
          >
            <Popup>Predicted landing zone</Popup>
          </Marker>
          <Circle
            center={[prediction.landing_point.lat, prediction.landing_point.lon]}
            radius={prediction.uncertainty_radius_km * 1000}
            pathOptions={{ color: "#1c7c4e", fillColor: "#1c7c4e", fillOpacity: 0.08 }}
          />
        </>
      )}
    </MapContainer>
  );
}
