# The physics behind OpenBalloon

Everything the calculator does reduces to four ideas. All symbols SI.

## 1. Atmosphere

We use the International Standard Atmosphere (ISA): temperature falls at
6.5 °C/km through the troposphere, is constant across the tropopause, then
rises slowly in the stratosphere. Pressure follows from hydrostatic balance,
density from the ideal gas law:

```
ρ(h) = p(h) / (R · T(h)),   R = 287.05 J/(kg·K)
```

Implemented in `backend/app/physics/atmosphere.py`, valid 0–47 km.

## 2. Lift (Archimedes)

A volume V of lifting gas displaces the same volume of air:

```
gross lift (kg)  = V · (ρ_air − ρ_gas)
neck lift        = gross lift − m_balloon        ← what a spring scale reads at the neck
free lift        = neck lift − m_payload         ← the surplus that makes it climb
```

Sea-level densities: air 1.225, helium 0.1786, hydrogen 0.0899 kg/m³.
Hydrogen gives ~9 % more lift per m³ and is far cheaper, but it's flammable —
the app warns accordingly.

## 3. Ascent rate

At terminal velocity, free-lift force equals aerodynamic drag on the balloon:

```
F_free = ½ · ρ_air · C_d · A · v²      →      v = √(2·F_free / (ρ_air·C_d·A))
```

with C_d ≈ 0.3 for an ascending latex balloon and A its cross-section.
As the balloon climbs, air density falls — but the balloon expands, so drag
area grows while lift force per volume shrinks in step. The net effect is a
roughly **constant ascent rate**, a well-verified approximation for latex
flights (typically 4–6 m/s). The calculator inverts this: you pick a target
ascent rate, it solves (by bisection) for the fill volume that produces it.

## 4. Burst altitude

Latex stretches until it can't. The gas inside stays near ambient pressure
and temperature, so the envelope volume tracks the air density ratio:

```
V(h) ≈ V_launch · ρ_air(0) / ρ_air(h)
```

Burst occurs when V(h) reaches the published burst-diameter volume of your
balloon (e.g. 7.86 m for a 1000 g balloon → 254 m³). We solve for the
altitude where the density ratio matches — that's your burst altitude.

**The classic trade-off falls straight out of this**: more gas → faster
ascent but earlier burst (lower altitude); less gas → higher burst but a slow
ascent that drifts further and risks a "floater".

## 5. Descent under parachute

Terminal descent speed at altitude h:

```
v(h) = √(2·m·g / (ρ(h)·C_d·A_chute)) = v_sea-level · √(ρ₀/ρ(h))
```

Descent starts fast in thin air (often 20–40 m/s just after burst — normal
and expected) and slows to the sea-level figure near the ground. Aim for
4–6 m/s at landing. Descent time is found by numerically integrating v(h)
from burst to ground (250 m steps).

## 6. Drift prediction (v0.1 model)

The MVP assumes one mean wind vector for ascent and 60 % of it for descent
(low-level winds are usually weaker):

```
drift = wind speed × time aloft, along the downwind bearing
```

Uncertainty radius = max(5 km, 25 % of total drift) — deliberately honest
about how coarse a constant-wind model is. v0.3 replaces this with real
forecast wind profiles integrated layer by layer (see ROADMAP.md).

## Known limitations

- Balloon burst diameters vary batch-to-batch (± a few %, which moves burst
  altitude by ±1–2 km).
- No solar heating / supercooling of the gas (matters most near sunrise/sunset).
- No "float" modelling for underfilled balloons.
- ISA is an average atmosphere; the real one on launch day differs.

Treat every number as a planning estimate. Cross-check launch-day
trajectories with a full wind-profile predictor before you fly.
