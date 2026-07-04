# Architecture & file guide

OpenBalloon is two small programs that talk over HTTP JSON:

```
Browser (Next.js, port 3000)  ──POST /api/plan──▶  FastAPI (port 8000)
        ▲                                             │
        └────────── JSON: calculation + prediction ───┘

localStorage = mission archive (v0.1)      PostgreSQL = reserved for v0.3
```

The frontend owns the **Mission** object (one JSON document describing a
flight design). Pressing *Run simulation* sends it to the backend, which is
stateless: pure physics in, numbers out. That separation means the physics
can be tested without a browser, and the UI can be rebuilt without touching
the science.

## Every file, explained

### Repository root

| File | What it does |
|---|---|
<<<<<<< HEAD
| `Start OpenBalloon.bat` | Windows double-click launcher: checks Python/Node, installs deps on first run, starts both servers in their own windows, opens the browser. |
| `Start OpenBalloon.command` | Mac double-click launcher — a two-line wrapper that runs `start.sh`. |
| `start.sh` | The shared Mac/Linux launcher: first-run setup, starts both servers in the background, opens the browser, stops everything cleanly when the window closes. |
| `START_HERE.txt` | Plain-English launch instructions for non-technical users. |
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
| `docker-compose.yml` | Starts backend + frontend (+ Postgres, unused until v0.3) with one command. |
| `.env.example` | Template for environment variables. Copy, never commit real `.env`. |
| `.gitignore` | Keeps build artifacts, secrets and virtualenvs out of git. |
| `README.md` | Setup instructions for Windows / Linux / Mac, VS Code guide. |

### backend/ (Python, FastAPI)

| File | What it does |
|---|---|
| `requirements.txt` | Python dependencies, pinned versions. |
| `Dockerfile` | Container recipe: Python 3.12 + deps + uvicorn server. |
| `app/main.py` | The API itself: routes, CORS, error handling. Start here. |
| `app/models/schemas.py` | Pydantic request schemas — the API contract. Validation (e.g. payload ≤ 10 kg) happens here for free. |
| `app/physics/atmosphere.py` | International Standard Atmosphere: temperature/pressure/density vs altitude, plus the inverse (altitude for a density) used to find burst height. |
| `app/physics/balloon.py` | The calculator. Solves for the gas fill that hits your target ascent rate, then derives lift, burst altitude, descent and cost. Fully commented physics at the top of the file. |
| `app/physics/predictor.py` | v0.1 constant-wind drift model: flight path, burst point, landing zone, uncertainty radius. Replaced by real wind profiles in v0.3. |
| `app/data/balloons.py` | Reference tables: balloon masses & burst diameters, parachutes, gas densities & prices, payload limits. Edit this to add balloon models. |
<<<<<<< HEAD
| `app/data/components.py` | The probe parts catalog: trackers, sensors, cameras, recovery aids, batteries (with cold-derating factors) and enclosures. Add your own hardware here. |
| `app/physics/probe.py` | Probe analyzer: mass/power/cost budgets, cold-weather battery endurance, warnings, and the opinionated A–E Flight Readiness Grade. |
| `tests/test_physics.py` | pytest sanity checks (ISA values, realistic burst altitudes, warnings, drift direction). Run with `pytest`. |
| `tests/test_probe.py` | Probe analyzer tests: grading, endurance, cold-battery and enclosure warnings. |
=======
| `tests/test_physics.py` | pytest sanity checks (ISA values, realistic burst altitudes, warnings, drift direction). Run with `pytest`. |
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

### frontend/ (TypeScript, Next.js 14 App Router)

| File | What it does |
|---|---|
| `package.json` | JS dependencies and the `dev`/`build`/`start` scripts. |
| `tsconfig.json` | TypeScript config; `@/*` maps to the project root. |
| `next.config.mjs` | Next.js config (defaults). |
| `Dockerfile` | Node 20 container running the dev server. |
| `app/layout.tsx` | Root HTML shell + page metadata. |
| `app/page.tsx` | The whole app's brain: owns the Mission state, calls the API, wires every component together. Read this second, after `main.py`. |
| `app/globals.css` | The design system — all colours, type and layout tokens documented at the top. No CSS framework; plain classes. |
| `lib/types.ts` | TypeScript mirror of the backend schemas + the `Mission` save-file format + `newMission()` defaults. |
| `lib/api.ts` | Tiny fetch client with friendly "is the backend running?" errors. |
<<<<<<< HEAD
| `lib/storage.ts` | localStorage archive + export/import of `.openballoon.json` files, with automatic migration of v1/v2 mission files into flight trains. |
| `lib/train.ts` | The flight-train model: element types (balloon/line/parachute/box), construction and legacy migration, mass/length/cost totals, design-rule checks, and the client-side fill-diameter estimator used to draw the balloon to scale. |
| `components/MissionForm.tsx` | Launch-conditions form (site, time, wind, ascent rate). The vehicle itself is designed in the Train Builder. |
=======
| `lib/storage.ts` | localStorage archive + export/import of `.openballoon.json` files. |
| `components/MissionForm.tsx` | The mission designer form (controlled inputs). |
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
| `components/ResultsPanel.tsx` | Flight summary: the phase strip (fill → ascent → burst → descent → landing) plus a stats grid and warnings. |
| `components/AltitudeChart.tsx` | Recharts altitude-vs-time profile. |
| `components/MissionMap.tsx` | Leaflet map: launch/burst/landing pins, dashed path, uncertainty circle. |
| `components/MapCard.tsx` | Wrapper that loads the map client-side only (Leaflet can't run during server rendering). |
| `components/MissionList.tsx` | Saved-mission list: open, export, delete, import. |
| `components/SafetyChecklist.tsx` | The pre-flight checklist. |
<<<<<<< HEAD
| `components/TrainBuilder.tsx` | The OpenRocket-style workspace: component tree (add/move/delete), to-scale SVG schematic with metre ruler, zoom and click-to-select, and the properties panel that edits whatever is selected — including each box's parts, battery pack and enclosure. |
| `components/ProbeReport.tsx` | Post-simulation verdict: the A–E readiness grade, budget stats, mass-split bar and the scored list of deductions. |
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

### docs/ and examples/

| File | What it does |
|---|---|
| `docs/ROADMAP.md` | v0.2 / v0.3 / v1.0 plan. |
| `docs/PHYSICS.md` | The maths behind the calculator, with assumptions and limits. |
| `docs/BUSINESS.md` | Freemium model, pricing tiers, open-core boundaries. |
| `examples/*.json` | Three ready-to-import missions (hobbyist, school, university). |

## Conventions

- **Keep the schemas in sync**: `backend/app/models/schemas.py` ↔ `frontend/lib/types.ts`.
- Backend never stores state in v0.1 — it's a calculator, safe to restart anytime.
- All physics constants and data tables live in `app/data/` and module-level constants, never inline in logic.
- Mission files carry `schemaVersion` so future versions can migrate old files.
