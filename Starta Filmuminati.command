#!/bin/bash
# Startar den lokala servern och öppnar sajten i webbläsaren. Stäng fönstret för att stoppa.
cd "$(dirname "$0")"
(sleep 1; open "http://localhost:4173") &
python3 serve.py 4173
