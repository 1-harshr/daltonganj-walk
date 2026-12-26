#!/bin/bash
# name|query  -> shots/name.png
for a in "$@"; do node tools/shot.mjs "http://localhost:5199/?shot&q=high&${a#*|}" shots/${a%%|*}.png 1400 800; done
