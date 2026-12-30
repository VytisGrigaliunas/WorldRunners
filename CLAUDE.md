# WorldRunners: guide for Claude

For people who run in their daily life and are travelling, for work, holidays or anything else, and want a good run in a city they do not know.

Running loops from where you are, past the sights, back to where you started. First city: Lima. Used next to Strava, never instead of it.

## Decisions to keep
- First screen: choose a distance, get a loop. Ready-made trails are the extra.
- Every route starts anywhere and ends where the runner began. It can be a loop or out and back: whichever stays on better ground. Never send people through dull streets only to close a circle.
- Stretches that a person has run and found good (`good-routes.json`) always come first. Then parks and seafront. City streets are only the way to get there.
- During a run the map fills the screen, turns with the runner and shows little: streets, route, next turn, lights, next sight.
- Few turns, crossings and traffic lights matter more than passing one more sight.
- No account. The runner's location never leaves the phone.
- During a run show only distance, time and pace. Strava does the rest.
- Loops are not made in the historic centre, for safety. Only the fixed trail there.
- What to pass: views, parks, seafront, street art and small surprises, not only monuments and museums.
- English and Spanish, kilometres and miles.
- Group runs show how many are going, never who.
- Each ready-made trail has its own colour, the same on the map, its distance label and the list. Trails that share a street are drawn side by side.

## How to work
1. Edit the source files, not `site/`. Then run `python3 mk.py`. Raise the cache name (`trote-N`) in `mk.py` on every release.
2. After changing map data: `graph.py`, copy `graph.json` to `graph-base.json`, `node close.js`, `node good.js`, then `mk.py`.
   To add a recording: `node good.js add file.gpx "Name"`, then `mk.py`. It cuts 200 m from each end. Never commit the recording itself: this repository is public and it shows where someone stays.
3. Before a release run `test3.py`, `test4.py` (needs a local Postgres with `group-runs.sql`), `test5.py`, `test6.py` and `test7.py`, and look at screenshots at 412 px wide.
4. After changing `planner.js` run `node quality.js` and compare turns, lights and crossings per km with the last release. They must not get worse.
5. `main` goes live by itself on Netlify. Save each release as a branch, `version-N`.
6. Never commit secret keys. `config.js` holds only the public one.
7. Text on screen is written as `«English|Español»` and goes through `lx()`. Sights and trails have their Spanish in `stories.js`. Run `test6.py` after any text change.
8. Say plainly what was tested only in simulation.

## Next, in order
1. The owner's recordings of good routes in Lima.
2. Route page with photos, and a map of all routes nearby with how far each is.
3. Android app that works with the phone locked (Capacitor).
4. Share link for made routes.
5. Map provider that allows public launch and offline use.
6. Second city.

Later ideas are in `IDEAS.md`. Add new ones there.
