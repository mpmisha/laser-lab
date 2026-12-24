# Laser Lab

Turn the mirrors to light every round receiver at once. Tap a dial or use
Tab and Enter/Space. Purple splitters pass light straight through and reflect
a second branch. Each square filter replaces the beam's color and shape.
Stars accept any beam; triangles and diamonds need their own shape. Light
continues through receivers. There's no clock or move limit.

Use Hint to highlight one turn on a shortest solution. Undo also reverses
a reset. Choose any of the 13 boards from the grid button; solved boards
and the selected level stay on this device. Next never fires automatically.

Serve the root with `python3 -m http.server 8000`, then open
`http://localhost:8000/`. After the first online visit, use Add to Home Screen
for offline play. The hub supplies language, shared sound, vibration and
anonymous telemetry preferences. Set `localStorage.telemetry = 'off'` before
loading to opt out locally; DNT and Global Privacy Control are respected.

Run `node tests/levels.mjs` with Node 22.7+ to enumerate every dial
configuration, reject solved starts and verify minimum solutions. Level
notation is in `js/optics.js`. Bump the isolated cache version in
`service-worker.js` when changing the shell.
