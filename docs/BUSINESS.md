# OpenBalloon business model

Open-core freemium: the physics and local planner are open source forever;
revenue comes from cloud convenience, collaboration and institution features.

## Tiers

| | Free | Pro (£8/month or £69/year) | School / Club (£149/year) | University / Research (custom) |
|---|---|---|---|---|
| Mission designer & balloon calculator | ✅ | ✅ | ✅ | ✅ |
| Local save + mission file export/import | ✅ | ✅ | ✅ | ✅ |
| Example missions & basic HTML report | ✅ | ✅ | ✅ | ✅ |
| Constant-wind prediction | ✅ | ✅ | ✅ | ✅ |
| Full wind-profile + Monte Carlo prediction | — | ✅ | ✅ | ✅ |
| Cloud mission archive & sync | — | ✅ | ✅ | ✅ |
| Live telemetry dashboard + logs | — | ✅ | ✅ | ✅ |
| PDF report export | — | ✅ | ✅ | ✅ |
| Team collaboration (shared workspace) | — | — | ✅ up to 30 seats | ✅ unlimited |
| Custom branding on reports/dashboard | — | — | ✅ | ✅ |
| SSO, data export agreements, support SLA | — | — | — | ✅ |

Pricing sits inside the requested bands (Pro £5–15/mo, School £99–299/yr)
with room to test. Annual Pro at £69 nudges hobbyists toward yearly.

## Why this split works

- **The free tier is genuinely complete** for a first flight — that's the
  marketing engine. Teachers try it free, schools pay for the class workspace.
- **Paid features are server-side by nature** (cloud storage, heavy
  prediction compute, telemetry ingest, team auth), so the open-source core
  isn't crippled — the paid line follows the architecture line.
- **Schools budget annually**, hence per-year pricing with an invoice option.

## Open-core boundary

Open source (this repo, MIT): physics engine, mission designer, local
archive, basic predictor, checklist, HTML report.

Proprietary cloud (separate private repo from v0.3): accounts/billing,
cloud sync, telemetry ingest service, PDF rendering service, team features.
The open app remains fully usable self-hosted without any of it.

## Distribution

1. Free hosted app at **openballoon.com** (demo mode = the landing page).
2. GitHub open-source core — the HAB community (UKHAS, SondeHub users,
   r/highaltitudeballooning) is small, technical and shares tools readily.
3. Content: "plan your first school balloon launch" guides for teachers.
4. Later: Tauri desktop build for offline field use (a real pain point —
   launch sites rarely have Wi-Fi).
