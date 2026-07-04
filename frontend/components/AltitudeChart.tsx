"use client";

/** Altitude vs time profile built from the predictor's flight path. */

import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts";
import type { PathPoint } from "@/lib/types";

export default function AltitudeChart({ path }: { path: PathPoint[] }) {
  const data = path.map((p) => ({
    t: p.t_min,
    altitude: Math.round(p.altitude_m / 100) / 10, // km, 1 dp
  }));

  return (
    <div className="card">
      <h2>Altitude profile</h2>
      <div style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="alt" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2f6fa7" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#2f6fa7" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#e3e9ef" vertical={false} />
            <XAxis
              dataKey="t"
              tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
              label={{ value: "minutes after launch", position: "insideBottom", dy: 8, fontSize: 11 }}
            />
            <YAxis
              tick={{ fontSize: 11, fontFamily: "IBM Plex Mono" }}
              label={{ value: "km", angle: -90, position: "insideLeft", fontSize: 11 }}
            />
            <Tooltip
              formatter={(v: number) => [`${v} km`, "altitude"]}
              labelFormatter={(t) => `t + ${t} min`}
            />
            <Area
              type="monotone"
              dataKey="altitude"
              stroke="#2f6fa7"
              strokeWidth={2}
              fill="url(#alt)"
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
