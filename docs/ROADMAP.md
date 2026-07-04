# OpenBalloon roadmap

Guiding rule: every release must be launch-day useful on its own. Ship small, ship working.

## v0.1 — MVP (this repo, done)

- Mission designer form (name, site, coordinates, date/time, payload, balloon, gas, parachute)
- Balloon calculator: fill volume, neck/free lift, ascent rate, burst altitude, descent rate, flight times, gas cost, payload limits, warnings
- Constant-wind flight predictor with burst point, landing zone and honest uncertainty radius
- Interactive Leaflet map: path, burst and landing markers, uncertainty circle
- Altitude profile chart
- Static safety checklist (CAA/FAA-style prompts)
- Save/load missions in localStorage; export/import shareable `.openballoon.json` files
- Demo mode by default — no login anywhere
<<<<<<< HEAD
- **Train Builder (shipped early from v0.2)**: OpenRocket-style tree + to-scale schematic + properties workspace for the whole flight train; multiple payload boxes, reorderable elements, design-rule warnings
- **Probe analysis**: parts catalog, mass/power/cost budgets, cold-derated endurance vs predicted flight time, A–E Flight Readiness Grade
=======
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
- Docker Compose one-command setup

## v0.2 — Better predictions & payload design (~6–8 weeks)

- **Real wind data**: pull the wind profile for the launch time/place from Open-Meteo (GFS), integrate the trajectory layer by layer; option to link out to / compare with the SondeHub (CUSF) predictor
<<<<<<< HEAD
- **Train Builder v2**: drag-and-drop reordering, custom user-defined components, per-box analysis for multi-box trains, per-component data-logging plan, telemetry option picker
=======
- **Payload designer**: component library (trackers, sensors, cameras, batteries), drag-in mass budget, power budget with battery-life estimate, telemetry option picker
>>>>>>> 71725a26d13be4fc014ba1a2294f4b7085dbd598
- **Mission report v1**: printable HTML report — mission summary, map snapshot, altitude chart, checklist state
- **Editable checklist**: per-mission checklist saved with the mission; country presets (UK CAA, US FAA Part 101, EU)
- Unit toggles (metric/imperial), geocoding search for launch sites
- CI (GitHub Actions): backend pytest + frontend type-check on every PR

## v0.3 — Accounts, cloud & telemetry (~3 months after v0.2)

- **PostgreSQL goes live**: user accounts (email magic-link), cloud-saved missions, mission archive with search — the Postgres service in docker-compose is already waiting
- **Live telemetry module v1**: WebSocket ingest endpoint; browser Web Serial input for USB/LoRa receivers; live dashboard (altitude, speed, temp, pressure, battery, GPS on the map); telemetry logs saved per mission
- **PDF report export** (server-side render of the HTML report)
- Public mission-share links (read-only)
- Monte Carlo landing prediction: run N perturbed simulations → landing probability ellipse instead of a plain circle

## v1.0 — Teams, Pro & polish

- Team workspaces: roles, shared missions, comments (schools/clubs plan)
- Custom branding for schools and clubs
- Billing (Stripe): Free / Pro / School / University tiers — see docs/BUSINESS.md
- Post-flight analysis: import real telemetry log, overlay actual vs predicted path
- Mission archive gallery: opt-in public gallery of shared designs
- Desktop app (Tauri) wrapping the web app for offline field use
- Accessibility and i18n pass; hosted cloud at openballoon.com

## Explicitly out of scope for now

- Zero-pressure / superpressure balloon physics (latex only until v1.0+)
- Rocket/glider descent modes
- Hardware sales
