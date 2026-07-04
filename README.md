# 🎈 OpenBalloon

**Design, simulate and plan high-altitude balloon missions — like OpenRocket, but for weather balloons.**

For hobbyists, schools, universities, STEM clubs and small research teams.

**v0.1 MVP includes:**

- **Mission designer** — name, launch site & coordinates, date/time, payload mass, balloon (200 g–3000 g), helium or hydrogen, parachute
<<<<<<< HEAD
- **Train Builder (OpenRocket-style)** — a three-pane design workspace: component tree on the left, a **to-scale schematic** of your whole flight train in the middle (balloon → line → parachute → line → payload boxes, with a metre ruler and zoom), and a properties panel on the right. Click any part in the tree or drawing to select and edit it; add, reorder and delete lines, parachutes and boxes; the balloon is even drawn at its estimated fill diameter for your train's mass
- **Probe/payload design** — fill boxes from a catalog of real HAB parts (trackers, sensors, cameras, batteries, foam enclosures), with mass/power/cost budgets, cold-derated battery endurance checked against the real predicted flight time, and an A–E **Flight Readiness Grade** with every deduction explained
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
- **Balloon calculator** — gas fill volume, neck & free lift, ascent rate, burst altitude, descent rate, flight times, gas cost, payload limits, safety warnings
- **Flight predictor** — predicted path, burst point, landing zone and uncertainty radius (constant-wind model; full wind profiles in v0.3)
- **Interactive map** — Leaflet/OpenStreetMap with launch, burst and landing markers
- **Altitude profile chart**
- **Safety checklist** — CAA/FAA-style pre-flight prompts (NOTAM, recovery, abort criteria)
- **Mission archive** — save missions in your browser, export/import shareable `.openballoon.json` files
- **Demo mode by default** — no account, no login, nothing to sign up for

> ⚠️ **Safety first.** Unmanned balloon launches are regulated. In the UK contact the CAA (NOTAM required); in the US see FAA FAR Part 101. Simulation results are planning estimates, not launch-day predictions.

---

<<<<<<< HEAD
## 🚀 Quick start — just double-click it

**One-time prep** (only ever done once): install [Python 3.11+](https://www.python.org/downloads/) (Windows: **tick "Add Python to PATH"**) and [Node.js LTS](https://nodejs.org/).

Then:

| Your computer | Double-click this file |
|---|---|
| **Windows** | `Start OpenBalloon.bat` |
| **Mac** | `Start OpenBalloon.command` |
| **Linux** | `start.sh` |

The app opens in your browser at **http://localhost:3000**. Done.

- **First launch** downloads everything it needs — allow 2–3 minutes and an internet connection. Every launch after that takes seconds.
- **To stop:** Windows — close the two "OpenBalloon" windows it opened. Mac/Linux — close the launcher window or press `Ctrl+C`.
- **Mac, first time only:** if macOS blocks the file, right-click it → **Open** → **Open**.
- **Windows, if the window flashes and vanishes:** Python isn't on PATH — reinstall it with the "Add Python to PATH" box ticked.

(There's also a plain-English copy of this in `START_HERE.txt`.)

---

## Alternative: Docker (one command, all platforms)

If you already use [Docker Desktop](https://www.docker.com/products/docker-desktop/):

```bash
docker compose up --build
```

App: http://localhost:3000 · Interactive API docs: http://localhost:8000/docs · Stop with `Ctrl+C`.

---

## Alternative: manual setup (for developers)

You need **Python 3.11+** and **Node.js 18+** (20 recommended). This is exactly what the launcher scripts automate for you.
=======
## Quick start (Docker — easiest, all platforms)

Requires [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows/Mac) or Docker Engine (Linux).

```bash
git clone https://github.com/YOURNAME/openballoon.git
cd openballoon
docker compose up --build
```

Then open:

- **App:** http://localhost:3000
- **API docs (interactive):** http://localhost:8000/docs

Stop with `Ctrl+C`. That's it.

---

## Manual setup (no Docker)

You need **Python 3.11+** and **Node.js 18+** (20 recommended).
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

### 1. Backend

**Windows (PowerShell):**

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

> If activation is blocked: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

**Linux / Mac:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Check it's alive: http://localhost:8000/health → `{"status":"ok"}`

### 2. Frontend (new terminal)

**All platforms:**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. The header shows **API connected** when both halves are talking.

### 3. Environment variables (optional)

The defaults just work locally. To change ports/URLs, copy `.env.example`:

- Docker: `cp .env.example .env` (Windows: `copy .env.example .env`)
- Manual: create `frontend/.env.local` containing `NEXT_PUBLIC_API_URL=http://localhost:8000`

---

## Running it in VS Code

1. **Open the folder**: File → Open Folder → `openballoon`.
2. Install recommended extensions: **Python** (ms-python), **Pylance**, and the built-in TypeScript support is enough for the frontend. Add **ESLint** and **Docker** if you like.
3. **Terminal 1** (`` Ctrl+` ``): run the backend commands above. VS Code will offer to select the `.venv` interpreter — say yes, and you get autocomplete inside `app/physics/`.
4. **Terminal 2** (click `+` in the terminal panel): run the frontend commands.
5. Edit anything — both servers hot-reload. Try changing a balloon's burst diameter in `backend/app/data/balloons.py` and re-running a simulation.
6. **Run the tests**: in the backend terminal, `pytest` (8 tests, <1 s). Or use VS Code's Testing sidebar (beaker icon) after selecting pytest in Python settings.

## Try it in 60 seconds

1. Start the app, click **Import mission file…** in *Saved missions*.
2. Pick `examples/first-flight-cambridge.json`.
<<<<<<< HEAD
3. The flight train appears in the builder — click the balloon, parachute or payload box to inspect it. Press **Run simulation** to see the helium fill, burst altitude near 30 km, the landing zone east of Cambridge, and the probe's readiness grade.
=======
3. Press **Run simulation**. You should see ~3.2 m³ of helium, burst near 31 km, and a landing zone drifting east of Cambridge with a ±20 km circle.
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598

## Project structure

```
openballoon/
  frontend/    Next.js 14 + TypeScript UI (form, map, charts, archive)
  backend/     FastAPI + physics engine (atmosphere, lift, burst, drift)
  docs/        ARCHITECTURE.md · PHYSICS.md · ROADMAP.md · BUSINESS.md
  examples/    Ready-to-import sample missions
<<<<<<< HEAD
  Start OpenBalloon.bat        ← Windows: double-click to run
  Start OpenBalloon.command    ← Mac: double-click to run
  start.sh                     ← Linux launcher
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
  docker-compose.yml
```

**Every single file is explained in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).**
The maths is derived in [`docs/PHYSICS.md`](docs/PHYSICS.md).
What's next is in [`docs/ROADMAP.md`](docs/ROADMAP.md) (v0.2: real wind data + payload designer; v0.3: accounts, cloud missions, live telemetry; v1.0: teams & Pro).

## API in one minute

The backend is a stateless calculator. Full interactive docs at `/docs`, but the core call is:

```bash
curl -X POST http://localhost:8000/api/plan -H "Content-Type: application/json" -d '{
  "calculate": {"balloon_type":"1000g","gas_type":"helium","payload_mass_kg":1.2},
  "launch_lat": 52.2, "launch_lon": 0.12,
  "wind_speed_m_s": 12, "wind_direction_deg": 250
}'
```

## Troubleshooting

| Symptom | Fix |
|---|---|
| Header says **API offline** | Backend isn't running, or it's on a different port — check terminal 1 and `NEXT_PUBLIC_API_URL`. |
| CORS error in browser console | Set `CORS_ORIGINS` in the backend env to your frontend URL. |
| Map tiles blank | You're offline — OpenStreetMap tiles need internet. Everything else works offline. |
| `uvicorn` not found | The virtualenv isn't activated (prompt should show `(.venv)`). |
| Port already in use | `uvicorn app.main:app --reload --port 8001` and update `NEXT_PUBLIC_API_URL`. |

## Contributing & license

MIT-licensed open core (see `docs/BUSINESS.md` for the open-core boundary).
PRs welcome — run `pytest` in `backend/` before submitting. Good first
issues: add balloon models to `app/data/balloons.py`, add country checklist
presets, improve mobile layout.
