#!/usr/bin/env bash
# Mac double-click launcher — hands over to the shared start.sh.
cd "$(dirname "$0")"
exec bash ./start.sh
