# WorldRunners

Running trails that show you the city. For runners on holiday, used next to Strava. First city: Lima.

Live app: https://worldrunners.netlify.app

## What is where
- `site/` is the finished app, the part that goes online.
- `app.js` screens, map, voice and live run. `engine.js` GPS and distance. `social.js` group runs.
- `src.html` sights, trails and styles. `stories.js` audio teasers and recap facts. `data.json` map and routes.
- `config.js` address and public key of the online database (Supabase). Never put a secret key here.
- `group-runs.sql` sets up the database.
- `mk.py` builds `site/` from the files above: `python3 mk.py`.
- `test3.py`, `test4.py` automatic tests.

## Versions
- `version-1` Strava companion with audio stories.
- `version-2` group runs.

Map data © OpenStreetMap contributors (ODbL).
