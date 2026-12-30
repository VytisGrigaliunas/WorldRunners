# WorldRunners

Running trails that show you the city. For runners on holiday, used next to Strava. First city: Lima.

Live app: https://worldrunners.netlify.app

## What is where
- `site/` is the finished app, the part that goes online.
- `app.js` screens, map, voice and live run. `engine.js` GPS and distance. `social.js` group runs.
- `src.html` sights, trails and styles. `stories.js` audio teasers and recap facts. `data.json` map and routes.
- `planner.js` turns trails to start anywhere, and makes loops of a chosen distance. `graph.json` streets and paths it uses (built by `graph.py`).
- `close.js` closes one-way trails into loops.
- `nav.js` the guide map shown during a run. `good.js` turns recordings into preferred stretches (`good-routes.json`).
- `IDEAS.md` ideas for later.
- `i18n.js` language and units.
- `config.js` address and public key of the online database (Supabase). Never put a secret key here.
- `group-runs.sql` sets up the database.
- `mk.py` builds `site/` from the files above: `python3 mk.py`.
- `test3.py`, `test4.py`, `test5.py` automatic tests.

## Versions
- `version-1` Strava companion with audio stories.
- `version-2` group runs.
- `version-3` every trail is a loop from wherever you start, and loops by distance.
- `version-4` making a loop is the first screen; loops with fewer turns and crossings. `node quality.js` measures them.
- `version-5` Spanish, miles, route file for watches, and 16 more places such as viewpoints, parks and murals.
- `version-6` tilted guide map that turns with you, out-and-back routes, new colours, and good routes taken from recordings.

Streets for loops: OpenStreetMap through github.com/rodrigolopezu/road-network-extraction-lima-osmnx.

Map data © OpenStreetMap contributors (ODbL).
