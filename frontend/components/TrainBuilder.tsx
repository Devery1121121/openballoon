"use client";

/**
 * Train Builder — OpenBalloon's OpenRocket-style design workspace.
 *
 * Three panes, exactly like OpenRocket's main window:
 *
 *   ┌────────────┬──────────────────────────────┬──────────────────┐
 *   │ Component  │  Schematic (SVG, TO SCALE,   │  Properties of   │
 *   │ tree       │  metre ruler, zoom, click    │  the selected    │
 *   │ + add/move │  any part to select it)      │  component       │
 *   └────────────┴──────────────────────────────┴──────────────────┘
 *
 * The train is the vehicle: balloon → line → parachute → line → box(es).
 * Everything below the balloon is payload mass; it all feeds the simulator.
 */

import { useMemo, useState } from "react";
import type { Catalog, GasType } from "@/lib/types";
import { BALLOON_OPTIONS, PARACHUTE_OPTIONS } from "@/lib/types";
import {
  type Train, type TrainElement,
  trainTotals, trainIssues, boxMassKg,
  estimateLaunchDiameterM, PARACHUTE_SPECS, ENCLOSURE_SIZE_M, LINE_MASS_G_PER_M,
} from "@/lib/train";

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  tracker: { label: "Trackers", color: "#f4541d" },
  sensor: { label: "Science", color: "#2f6fa7" },
  camera: { label: "Cameras", color: "#7a4fb3" },
  recovery: { label: "Recovery", color: "#1c7c4e" },
  thermal: { label: "Thermal", color: "#a05a00" },
};

const KIND_ICON: Record<TrainElement["kind"], string> = {
  balloon: "🎈", line: "┃", parachute: "☂", box: "▣",
};

interface Props {
  train: Train;
  catalog: Catalog;
  onChange: (train: Train) => void;
}

export default function TrainBuilder({ train, catalog, onChange }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(
    train.find((e) => e.kind === "box")?.id ?? null,
  );
  const [zoom, setZoom] = useState(1);

  const totals = useMemo(() => trainTotals(train, catalog), [train, catalog]);
  const issues = useMemo(() => trainIssues(train), [train]);
  const selected = train.find((e) => e.id === selectedId) ?? null;

  /* ---- Tree operations -------------------------------------------------- */

  function update(el: TrainElement) {
    onChange(train.map((e) => (e.id === el.id ? el : e)));
  }
  function remove(id: string) {
    onChange(train.filter((e) => e.id !== id));
    if (selectedId === id) setSelectedId(null);
  }
  function move(id: string, dir: -1 | 1) {
    const i = train.findIndex((e) => e.id === id);
    const j = i + dir;
    if (i <= 0 || j <= 0 || j >= train.length) return; // balloon stays at top
    const next = [...train];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  }
  function add(kind: "line" | "parachute" | "box") {
    const el: TrainElement =
      kind === "line"
        ? { id: crypto.randomUUID(), kind, lengthM: 3 }
        : kind === "parachute"
          ? { id: crypto.randomUUID(), kind, parachuteType: "medium_1.2m" }
          : {
              id: crypto.randomUUID(), kind, name: `Payload box ${totals.boxes.length + 1}`,
              enclosureId: "foam_small", batteryId: "aa_lithium",
              batteryCount: 2, components: {},
            };
    onChange([...train, el]);
    setSelectedId(el.id);
  }

  function label(el: TrainElement): string {
    switch (el.kind) {
      case "balloon": return `Balloon — ${el.balloonType} ${el.gasType}`;
      case "line": return `Line — ${el.lengthM} m`;
      case "parachute": return `Parachute — ${PARACHUTE_SPECS[el.parachuteType]?.diameterM} m`;
      case "box": return el.name;
    }
  }

  return (
    <div className="card builder">
      <div className="builder-head">
        <h2 style={{ marginBottom: 0 }}>Train builder</h2>
        <div className="builder-totals">
          <span>payload <b>{totals.payloadKg.toFixed(2)} kg</b></span>
          <span>train <b>{totals.trainLengthM} m</b></span>
          <span>parts <b>£{Math.round(totals.costGbp)}</b></span>
        </div>
      </div>

      <div className="builder-grid">
        {/* ---------------- Component tree ---------------- */}
        <div className="tree-pane">
          {train.map((el, i) => (
            <div
              key={el.id}
              className={`tree-item ${el.id === selectedId ? "sel" : ""}`}
              onClick={() => setSelectedId(el.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === "Enter" && setSelectedId(el.id)}
            >
              <span className="tree-icon">{KIND_ICON[el.kind]}</span>
              <span className="tree-label">{label(el)}</span>
              {el.kind !== "balloon" && (
                <span className="tree-ops" onClick={(e) => e.stopPropagation()}>
                  <button className="tiny" aria-label="Move up" disabled={i <= 1}
                    onClick={() => move(el.id, -1)}>↑</button>
                  <button className="tiny" aria-label="Move down" disabled={i === train.length - 1}
                    onClick={() => move(el.id, 1)}>↓</button>
                  <button className="tiny" aria-label="Delete"
                    onClick={() => remove(el.id)}>✕</button>
                </span>
              )}
            </div>
          ))}
          <div className="btn-row" style={{ marginTop: 10 }}>
            <button className="small" onClick={() => add("line")}>+ line</button>
            <button className="small" onClick={() => add("parachute")}>+ parachute</button>
            <button className="small" onClick={() => add("box")}>+ box</button>
          </div>
          {issues.map((w) => <div className="warning" key={w}>{w}</div>)}
        </div>

        {/* ---------------- Schematic ---------------- */}
        <div className="canvas-pane">
          <div className="canvas-tools">
            <button className="tiny" onClick={() => setZoom((z) => Math.min(3, z * 1.3))}>+</button>
            <button className="tiny" onClick={() => setZoom((z) => Math.max(0.4, z / 1.3))}>−</button>
            <button className="tiny" onClick={() => setZoom(1)}>fit</button>
            <span className="note" style={{ marginTop: 0 }}>drawn to scale · click a part to edit it</span>
          </div>
          <TrainSchematic
            train={train}
            totals={totals}
            zoom={zoom}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
        </div>

        {/* ---------------- Properties ---------------- */}
        <div className="props-pane">
          {selected ? (
            <ElementProperties el={selected} catalog={catalog} onChange={update} />
          ) : (
            <p className="note">Select a component in the tree or the drawing.</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================================================================= */
/*  Schematic: the whole train drawn to scale with a metre ruler.          */
/* ======================================================================= */

function TrainSchematic({
  train, totals, zoom, selectedId, onSelect,
}: {
  train: Train;
  totals: ReturnType<typeof trainTotals>;
  zoom: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  // Balloon fill size estimated from the actual physics (drawing only).
  const balloon = totals.balloon;
  const balloonD = balloon
    ? estimateLaunchDiameterM(balloon.balloonType, balloon.gasType, totals.payloadKg)
    : 1.8;

  // Lay elements out top→bottom in metres.
  type Placed = { el: TrainElement; topM: number; heightM: number };
  const placed: Placed[] = [];
  let y = 0;
  for (const el of train) {
    let h = 0;
    if (el.kind === "balloon") h = balloonD;
    else if (el.kind === "line") h = el.lengthM;
    else if (el.kind === "parachute") h = (PARACHUTE_SPECS[el.parachuteType]?.diameterM ?? 1.2) * 0.6;
    else h = ENCLOSURE_SIZE_M[el.enclosureId] ?? 0.25;
    placed.push({ el, topM: y, heightM: h });
    y += h;
  }
  const totalM = Math.max(y, 1);

  const H = 460;                              // canvas px height
  const pxPerM = ((H - 40) / totalM) * zoom;  // fit at zoom=1
  const W = 340;
  const cx = W / 2 + 20;
  const px = (m: number) => 20 + m * pxPerM;

  const sel = (id: string) => (id === selectedId ? "sel-shape" : "");

  return (
    <div className="canvas-scroll" style={{ height: H }}>
      <svg
        width={W}
        height={Math.max(H, px(totalM) + 20)}
        role="img"
        aria-label="To-scale schematic of the flight train"
      >
        {/* metre ruler */}
        {Array.from({ length: Math.floor(totalM) + 1 }, (_, m) => (
          <g key={m}>
            <line x1={14} y1={px(m)} x2={22} y2={px(m)} stroke="#5b6b7c" strokeWidth={1} />
            <text x={2} y={px(m) + 3} fontSize={8.5} fill="#5b6b7c" fontFamily="IBM Plex Mono">
              {m}m
            </text>
          </g>
        ))}
        <line x1={18} y1={px(0)} x2={18} y2={px(totalM)} stroke="#d4dce4" strokeWidth={1} />

        {placed.map(({ el, topM, heightM }) => {
          const yTop = px(topM);
          const hPx = heightM * pxPerM;

          if (el.kind === "balloon") {
            const r = (balloonD / 2) * pxPerM;
            return (
              <g key={el.id} className={sel(el.id)} onClick={() => onSelect(el.id)} cursor="pointer">
                <ellipse cx={cx} cy={yTop + r} rx={r * 0.92} ry={r}
                  fill="#eaf1f8" stroke="#132437" strokeWidth={1.6} />
                <path d={`M ${cx - r * 0.1} ${yTop + 2 * r - 2} l ${r * 0.1} ${6} l ${r * 0.1} ${-6} Z`}
                  fill="#132437" />
                <text x={cx + r + 8} y={yTop + r} fontSize={9.5} fill="#5b6b7c" fontFamily="IBM Plex Mono">
                  {el.balloonType} · ≈{balloonD.toFixed(1)} m fill
                </text>
              </g>
            );
          }

          if (el.kind === "line") {
            return (
              <g key={el.id} className={sel(el.id)} onClick={() => onSelect(el.id)} cursor="pointer">
                {/* wide invisible hit area so thin lines are clickable */}
                <rect x={cx - 10} y={yTop} width={20} height={hPx} fill="transparent" />
                <line x1={cx} y1={yTop} x2={cx} y2={yTop + hPx}
                  stroke="#132437" strokeWidth={1.5} strokeDasharray="1 3" />
                <text x={cx + 10} y={yTop + hPx / 2 + 3} fontSize={9.5} fill="#5b6b7c" fontFamily="IBM Plex Mono">
                  {el.lengthM} m
                </text>
              </g>
            );
          }

          if (el.kind === "parachute") {
            const cw = ((PARACHUTE_SPECS[el.parachuteType]?.diameterM ?? 1.2) / 2) * pxPerM;
            return (
              <g key={el.id} className={sel(el.id)} onClick={() => onSelect(el.id)} cursor="pointer">
                <path d={`M ${cx - cw} ${yTop + hPx * 0.55} Q ${cx} ${yTop - hPx * 0.25} ${cx + cw} ${yTop + hPx * 0.55}`}
                  fill="#dcebf7" stroke="#2f6fa7" strokeWidth={1.6} />
                <line x1={cx - cw} y1={yTop + hPx * 0.55} x2={cx} y2={yTop + hPx} stroke="#2f6fa7" strokeWidth={1} />
                <line x1={cx + cw} y1={yTop + hPx * 0.55} x2={cx} y2={yTop + hPx} stroke="#2f6fa7" strokeWidth={1} />
                <line x1={cx} y1={yTop + hPx * 0.55} x2={cx} y2={yTop + hPx} stroke="#2f6fa7" strokeWidth={1} />
                <text x={cx + cw + 8} y={yTop + hPx * 0.5} fontSize={9.5} fill="#5b6b7c" fontFamily="IBM Plex Mono">
                  {PARACHUTE_SPECS[el.parachuteType]?.diameterM} m chute
                </text>
              </g>
            );
          }

          // box
          const bw = Math.max((ENCLOSURE_SIZE_M[el.enclosureId] ?? 0.25) * pxPerM, 14);
          return (
            <g key={el.id} className={sel(el.id)} onClick={() => onSelect(el.id)} cursor="pointer">
              <rect x={cx - bw / 2} y={yTop} width={bw} height={Math.max(hPx, 14)} rx={3}
                fill="#fbfcfe" stroke="#132437" strokeWidth={1.6} />
              <text x={cx + bw / 2 + 8} y={yTop + Math.max(hPx, 14) / 2 + 3}
                fontSize={9.5} fill="#5b6b7c" fontFamily="IBM Plex Mono">
                {el.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ======================================================================= */
/*  Properties panel: edits whatever is selected.                          */
/* ======================================================================= */

function ElementProperties({
  el, catalog, onChange,
}: {
  el: TrainElement;
  catalog: Catalog;
  onChange: (el: TrainElement) => void;
}) {
  if (el.kind === "balloon") {
    return (
      <>
        <h3 className="props-title">Balloon</h3>
        <div className="field">
          <label>Size</label>
          <select value={el.balloonType}
            onChange={(e) => onChange({ ...el, balloonType: e.target.value })}>
            {BALLOON_OPTIONS.map((b) => <option key={b} value={b}>{b} latex</option>)}
          </select>
        </div>
        <div className="field">
          <label>Lift gas</label>
          <select value={el.gasType}
            onChange={(e) => onChange({ ...el, gasType: e.target.value as GasType })}>
            <option value="helium">Helium</option>
            <option value="hydrogen">Hydrogen</option>
          </select>
        </div>
        <p className="note">The drawn size is the estimated fill diameter for this train's mass at a 5 m/s ascent.</p>
      </>
    );
  }

  if (el.kind === "line") {
    return (
      <>
        <h3 className="props-title">Line</h3>
        <div className="field">
          <label>Length: {el.lengthM} m</label>
          <input type="range" min={1} max={20} step={0.5} value={el.lengthM}
            onChange={(e) => onChange({ ...el, lengthM: Number(e.target.value) })} />
        </div>
        <p className="note">
          2 mm braided nylon, {LINE_MASS_G_PER_M} g/m ({(el.lengthM * LINE_MASS_G_PER_M)} g).
          Longer lines damp payload swing and keep boxes out of the balloon's wake.
        </p>
      </>
    );
  }

  if (el.kind === "parachute") {
    return (
      <>
        <h3 className="props-title">Parachute</h3>
        <div className="field">
          <label>Canopy</label>
          <select value={el.parachuteType}
            onChange={(e) => onChange({ ...el, parachuteType: e.target.value })}>
            {PARACHUTE_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label} ({PARACHUTE_SPECS[p.value].massG} g)
              </option>
            ))}
          </select>
        </div>
        <p className="note">Aim for 4–6 m/s at the ground — the simulator checks this for you.</p>
      </>
    );
  }

  /* ---- box: name, enclosure, power, contents ---- */
  const box = el;
  const massKg = boxMassKg(box, catalog);
  const count = Object.values(box.components).reduce((a, b) => a + b, 0);
  const fits = catalog.enclosures[box.enclosureId]?.fits_components ?? 0;

  function setQty(id: string, qty: number) {
    const components = { ...box.components };
    if (qty <= 0) delete components[id];
    else components[id] = Math.min(qty, 9);
    onChange({ ...box, components });
  }

  return (
    <>
      <h3 className="props-title">Payload box — {massKg.toFixed(2)} kg</h3>
      <div className="field">
        <label>Name</label>
        <input value={box.name} onChange={(e) => onChange({ ...box, name: e.target.value })} />
      </div>
      <div className="field">
        <label>Enclosure ({count}/{fits} parts)</label>
        <select value={box.enclosureId}
          onChange={(e) => onChange({ ...box, enclosureId: e.target.value })}>
          {Object.entries(catalog.enclosures).map(([id, en]) => (
            <option key={id} value={id}>{en.name}</option>
          ))}
        </select>
      </div>
      <div className="row2">
        <div className="field">
          <label>Battery</label>
          <select value={box.batteryId}
            onChange={(e) => onChange({ ...box, batteryId: e.target.value })}>
            {Object.entries(catalog.batteries).map(([id, b]) => (
              <option key={id} value={id} title={b.blurb}>{b.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Count</label>
          <input type="number" min={1} max={24} value={box.batteryCount}
            onChange={(e) =>
              onChange({ ...box, batteryCount: Math.max(1, Number(e.target.value) || 1) })} />
        </div>
      </div>

      {count > 0 && (
        <div className="manifest">
          {Object.entries(box.components).filter(([, q]) => q > 0).map(([id, qty]) => {
            const c = catalog.components[id];
            if (!c) return null;
            return (
              <div className="manifest-row" key={id}>
                <span className="cat-dot" style={{ background: CATEGORY_META[c.category].color }} />
                <span className="m-name">{c.name}</span>
                <span className="spacer" />
                <button className="tiny" onClick={() => setQty(id, qty - 1)}>−</button>
                <span className="qty">{qty}</span>
                <button className="tiny" onClick={() => setQty(id, qty + 1)}>+</button>
              </div>
            );
          })}
        </div>
      )}

      <details style={{ marginTop: 8 }} open={count === 0}>
        <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 600 }}>
          Parts shop
        </summary>
        {Object.entries(CATEGORY_META).map(([cat, meta]) => (
          <div key={cat} className="shop-group">
            <div className="shop-cat" style={{ color: meta.color }}>{meta.label}</div>
            {Object.entries(catalog.components)
              .filter(([, c]) => c.category === cat)
              .map(([id, c]) => (
                <div className="shop-row" key={id} title={c.blurb}>
                  <span className="m-name">{c.name}</span>
                  <span className="m-meta">{c.mass_g} g · £{c.cost_gbp}</span>
                  <span className="spacer" />
                  <button className="tiny"
                    onClick={() => setQty(id, (box.components[id] ?? 0) + 1)}>+</button>
                </div>
              ))}
          </div>
        ))}
      </details>
    </>
  );
}
