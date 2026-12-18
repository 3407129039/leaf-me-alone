#!/bin/bash
# Mac: serves this folder on localhost so the camera works, then opens the Clay Plant Garden.
# Keep this Terminal window open while you use the page; close it to stop.
cd "$(dirname "$0")"
PORT=8768
URL="http://localhost:$PORT/clay_plant_garden.html"
(sleep 2; open "$URL") &
echo "Clay Plant Garden is running at $URL"
echo "Close this window to stop it."
python3 -m http.server $PORT
