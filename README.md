# Laser Lab

Turn the mirrors to light every round receiver at once. Tap anywhere in
a diagonal line's cell or use
Tab and Enter/Space. Purple splitters pass light straight through and reflect
a second branch. Each square filter replaces the beam's color and shape.
Stars accept any beam; triangles and diamonds need their own shape. Light
continues through receivers. Starting on 8×8 boards, some puzzles have
several lasers. They all shine at once. Beams can cross, but a beam that
hits a laser stops there. Some 9×9 and 10×10 boards have two brass gates.
Light entering either gate comes out of its partner in the same direction
and color. There's no clock or move limit.

Use Hint to highlight one turn on a shortest solution. Undo also reverses
a reset. Tap the grid or level number to jump between 120 boards:
6×6 (1–12), 7×7 (13–36), 8×8 (37–60), 9×9 (61–90) and 10×10 (91–120).
Choose a size, then a number. The outlined number is the current board;
green checks mark solved boards. The picker opens focused on the current
level. Use Tab or Shift+Tab between buttons, arrows within a group, and
Home or End to jump to its first or last button. Escape closes the picker.

Progress stays on this device. The original `laser-lab.level` selection
remains zero-based. The old 13-bit completion save is imported automatically
into `laser-lab.completed.v2`, a JSON list of one-based level numbers.
On a winning turn, the receivers
ripple once (unless reduced motion is on). The solved board stays visible
for 1.5 seconds before **Level complete** appears. Select **Next level**
(**Choose level** on board 120), or use **View solution**
or Escape to inspect the board. The same next action stays below the board.
Levels never advance automatically.

Serve the root with `python3 -m http.server 8000`, then open
`http://localhost:8000/`. After the first online visit, use Add to Home Screen
for offline play. The hub supplies language, shared sound, vibration and
anonymous telemetry preferences. Set `localStorage.telemetry = 'off'` before
loading to opt out locally; DNT and Global Privacy Control are respected.

Run `node tests/levels.mjs` with Node 22.7+ to enumerate every mirror and splitter
configuration, reject solved starts and verify minimum solutions. Level
notation is in `js/optics.js`. Bump the isolated cache version in
`service-worker.js` when changing the shell.
