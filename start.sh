#!/usr/bin/env bash
# ============================================================
#  OpenBalloon launcher (Mac & Linux).
#  Mac users: double-click "Start OpenBalloon.command" instead
#  (it just runs this file). Linux: double-click or ./start.sh
#
#  First run installs everything (needs internet, ~2-3 min).
#  To stop: close this window or press Ctrl+C.
# ============================================================
set -e
cd "$(dirname "$0")"

echo ""
echo "  🎈 OpenBalloon — starting up..."
echo ""

# --- Check requirements ---------------------------------------
PY=python3; command -v python3 >/dev/null 2>&1 || PY=python
if ! command -v "$PY" >/dev/null 2>&1; then
  echo "[!] Python not found. Install it from https://www.python.org/downloads/"
  read -r -p "Press Enter to close..." _; exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js not found. Install the LTS version from https://nodejs.org/"
  read -r -p "Press Enter to close..." _; exit 1
fi

# --- First-run setup (only happens once) ----------------------
if [ ! -d backend/.venv ]; then
  echo "[1/2] First run: setting up the simulation engine..."
  "$PY" -m venv backend/.venv
  backend/.venv/bin/pip install -q -r backend/requirements.txt
fi
if [ ! -d frontend/node_modules ]; then
  echo "[2/2] First run: setting up the app... (2-3 minutes)"
  (cd frontend && npm install --no-audit --no-fund)
fi

# --- Start both servers, clean them up when this window closes -
cleanup() {
  echo ""
  echo "Stopping OpenBalloon..."
  kill "$BACK_PID" "$FRONT_PID" 2>/dev/null || true
  wait 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "Starting simulation engine (port 8000)..."
(cd backend && .venv/bin/uvicorn app.main:app --port 8000 >/tmp/openballoon-backend.log 2>&1) &
BACK_PID=$!

echo "Starting app (port 3000)..."
(cd frontend && npm run dev >/tmp/openballoon-frontend.log 2>&1) &
FRONT_PID=$!

# --- Wait until it responds, then open the browser -------------
echo "Waiting for OpenBalloon to be ready..."
for _ in $(seq 1 45); do
  if curl -s -o /dev/null http://localhost:3000 2>/dev/null; then break; fi
  sleep 2
done

if command -v open >/dev/null 2>&1; then open http://localhost:3000        # Mac
elif command -v xdg-open >/dev/null 2>&1; then xdg-open http://localhost:3000  # Linux
fi

echo ""
echo "  ✅ OpenBalloon is running:  http://localhost:3000"
echo "  Leave this window open. Close it (or Ctrl+C) to stop."
echo "  Logs: /tmp/openballoon-backend.log  /tmp/openballoon-frontend.log"
echo ""
wait
