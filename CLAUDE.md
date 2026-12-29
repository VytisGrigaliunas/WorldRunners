# WorldRunners: guide for Claude

For people who run in their daily life and are travelling, for work, holidays or anything else, and want a good run in a city they do not know.

Running loops from where you are, past the sights, back to where you started. First city: Lima. Used next to Strava, never instead of it.

## Decisions to keep
- First screen: choose a distance, get a loop. Ready-made trails are the extra.
- Every route is a loop, starts anywhere, works in both directions and ends where the runner began.
- Few turns, crossings and traffic lights matter more than passing one more sight.
- No account. The runner's location never leaves the phone.
- During a run show only distance, time and pace. Strava does the rest.
- Loops are not made in the historic centre, for safety. Only the fixed trail there.
- What to pass: views, parks, seafront, street art and small surprises, not only monuments and museums.
- English and Spanish, kilometres and miles.
- Group runs show how many are going, never who.

## How to work
1. Edit the source files, not `site/`. Then run `python3 mk.py`. Raise the cache name (`trote-N`) in `mk.py` on every release.
2. After changing map data: `graph.py`, then `node close.js`, then `mk.py`.
3. Before a release run `test3.py`, `test4.py` (needs a local Postgres with `group-runs.sql`), `test5.py` and `test6.py`, and look at screenshots at 412 px wide.
4. After changing `planner.js` run `node quality.js` and compare turns, lights and crossings per km with the last release. They must not get worse.
5. `main` goes live by itself on Netlify. Save each release as a branch, `version-N`.
6. Never commit secret keys. `config.js` holds only the public one.
7. Text on screen is written as `«English|Español»` and goes through `lx()`. Sights and trails have their Spanish in `stories.js`. Run `test6.py` after any text change.
8. Say plainly what was tested only in simulation.

## Next, in order
1. Android app that works with the phone locked (Capacitor).
2. Share link for made loops.
3. Map provider that allows public launch and offline use.
4. Mark areas to avoid.
5. Second city.
6. Climb and green areas, sunset time, picture to share.
