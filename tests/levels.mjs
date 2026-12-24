import assert from 'node:assert/strict';
import { levels, parse, trace, solution, falling } from '../js/optics.js';

const originals = [[1], [3], [7], [11], [1], [3], [11], [1], [6], [7], [43, 47], [125], [443, 447]];
const bands = [12, 36, 60, 90, 120];
assert.equal(levels.length, bands.at(-1));

// Ignore spacing, colors, starting orientations, reflections and rotations.
// Compare the arrangement of emitters, turns and receivers alone.
function fingerprint({ cells, n }) {
  const shape = cells.toLowerCase().replace(/[>v<^]/g, '@').replace(/[orb]/g, 'o');
  const points = [...shape].flatMap((tile, i) =>
    '@mso'.includes(tile) ? [[i % n, Math.floor(i/n), tile]] : []);
  const variants = [];
  for (let rotation = 0; rotation < 4; rotation++) {
    const xs = [...new Set(points.map(p => p[0]))].sort((a,b) => a-b);
    const ys = [...new Set(points.map(p => p[1]))].sort((a,b) => a-b);
    for (const columns of [xs, xs.slice().reverse()]) {
      variants.push(points.map(([x,y,t]) => `${columns.indexOf(x)},${ys.indexOf(y)}${t}`).sort().join(':'));
    }
    for (const point of points) [point[0], point[1]] = [-point[1], point[0]];
  }
  return variants.sort()[0];
}

// Reverse BFS is an independent distance oracle for every possible
// starting position. Only trace(), never the shipped hints, seeds the search.
function checkHints(level, wins) {
  const distances = new Int16Array(2 ** level.turns.length).fill(-1);
  const queue = wins.slice();
  for (const state of wins) distances[state] = 0;
  for (const state of queue) {
    for (let i = 0; i < level.turns.length; i++) {
      const next = state ^ (1 << i);
      if (distances[next] !== -1) continue;
      distances[next] = distances[state] + 1;
      queue.push(next);
    }
  }
  for (const state of queue) {
    const path = solution(level, state);
    assert.equal(path.length, distances[state]);
    let mask = state;
    for (const turn of path) {
      assert.ok(Number.isInteger(turn) && turn >= 0 && turn < level.turns.length);
      const next = mask ^ (1 << turn);
      assert.equal(distances[next], distances[mask] - 1);
      mask = next;
    }
    assert.ok(wins.includes(mask));
  }
  return distances[0];
}

assert.equal(new Set(levels.map(l => l.cells)).size, 120);
assert.equal(levels.findIndex(l => l.sources.length === 2) + 1, 37);
assert.equal(levels.findIndex(l => l.cells.includes('P')) + 1, 61);
assert.equal(levels.findIndex(l => l.sources.length === 3) + 1, 91);
assert.equal(levels[60].sources.length, 1);
assert.ok(trace(levels[60], 0).lit.size, 'gate tutorial demonstrates transfer immediately');
assert.ok(!levels[90].cells.includes('P'));
assert.ok(levels[119].cells.includes('P') && levels[119].sources.length === 3);
const layouts = new Set();
const groups = bands.map(() => []);
let configurations = 0, lastMinimum = 0;
for (const [i, level] of levels.entries()) {
  const band = bands.findIndex(end => i < end);
  const { n, cells, turns, targets, source, sources } = level;
  assert.equal(n, band + 6, `level ${i+1}`);
  assert.ok(turns.length <= 14);
  assert.match(cells, /^[.mMsSoRBrbP>v<^]+$/);
  assert.equal(cells.length, n*n);
  assert.equal(source, sources[0]);
  assert.deepEqual(sources, [...cells.matchAll(/[>v<^]/g)].map(m => m.index));
  assert.ok(sources.length >= 1 && sources.length <= (n < 8 ? 1 : n === 10 ? 3 : 2));
  const gates = cells.match(/P/g)?.length ?? 0;
  assert.ok(gates === 0 || (n >= 9 && gates === 2));
  assert.ok(level.targets.length);
  assert.ok(!trace(level, 0).won);
  const moves = solution(level);
  assert.ok(moves?.length, `unsolvable: ${i+1}`);
  const mask = moves.reduce((state, turn) => state ^ (1 << turn), 0);
  assert.ok(trace(level, mask).won);
  const wins = [];
  for (let state = 0; state < 2 ** level.turns.length; state++) {
    configurations++;
    const result = trace(level, state);
    assert.ok(result.lines.length <= 12 * level.cells.length);
    assert.equal(result.won, level.targets.every(at => result.lit.has(at)));
    if (result.won) wins.push(state);
  }
  if (i < originals.length) assert.deepEqual(wins, originals[i]);
  else assert.equal(wins.length, 1, `every turn must matter on level ${i+1}`);
  const minimum = checkHints(level, wins);
  if ([36, 60, 90].includes(i)) assert.ok(minimum < lastMinimum, 'easier mechanic introduction');
  else if (i >= 12) assert.ok(minimum >= lastMinimum, `difficulty drop at ${i+1}`);
  lastMinimum = minimum;
  const shape = fingerprint(level);
  if (i >= originals.length) assert.ok(!layouts.has(shape), `reused layout ${i+1}`);
  layouts.add(shape);
  const { lines } = trace(level, mask);
  const splits = turns.filter(at => /[sS]/.test(cells[at])).length;
  const visited = new Set(lines.map(l => l.y*n + l.x));
  if (gates) {
    // The entrance has an incoming segment but no outgoing segment.
    for (const line of lines) {
      const at = (line.y+line.dy)*n + line.x+line.dx;
      if (!line.outside && cells[at] === 'P') visited.add(at);
    }
    assert.ok(!trace({ ...level, cells: cells.replaceAll('P', '.') }, mask).won);
  }
  if (sources.length > 1) {
    // Suppress emission, not absorption. Removing rays can never add light,
    // so losing at the unique winning mask proves no subset can solve it.
    const routes = sources.map(s => {
      const others = sources.filter(at => at !== s);
      assert.ok(!trace({ ...level, sources: others }, mask).won, `unused emitter at ${i+1}`);
      return new Set(trace({ ...level, sources: [s] }, mask).lines.map(l => l.y*n + l.x));
    });
    assert.ok(turns.some(at => routes.filter(route => route.has(at)).length > 1),
      `no shared turn at ${i+1}`);
  }
  if (i >= originals.length) {
    assert.ok(cells.includes('b') && cells.includes('r'));
    assert.ok(visited.size >= n*n*.5, `sparse route at ${i+1}`);
    assert.equal(new Set([...visited].map(at => at%n)).size, n);
    assert.equal(new Set([...visited].map(at => Math.floor(at/n))).size, n);
    const horizontal = new Set(lines.filter(l => l.dx).map(l => l.y*n + l.x));
    assert.ok(lines.some(l => l.dy && cells[l.y*n+l.x] === '.' && horizontal.has(l.y*n+l.x)));
    assert.ok(splits >= 1 && targets.length >= 2);
  }
  groups[band].push({ minimum, splits, targets: targets.length, coverage: visited.size, direction: cells[source] });
}
for (const [i, group] of groups.entries()) {
  const stats = {};
  for (const key of ['minimum','splits','targets','coverage']) {
    const average = rows => rows.reduce((sum,row) => sum + row[key], 0) / rows.length;
    stats[key] = average(group).toFixed(2);
    if (i) assert.ok(average(group) > average(groups[i-1]));
  }
  if (i) assert.equal(new Set(group.map(row => row.direction)).size, 4);
  console.log(`${group.length} levels at ${6+i}×${6+i}, means:`, stats);
}
console.log(`${configurations} configurations checked`);
assert.equal(solution(parse('>Br ... ...')), null);
assert.deepEqual(solution(parse('..o ... >.M')), [0]);
assert.equal(falling(levels[0], 14, 0), true);
assert.equal(falling(levels[0], 14, 1), false);
assert.ok(trace(parse('>oo ... ...'), 0).won);
assert.ok(trace(parse('>RrBb ..... ..... ..... .....'), 0).won);
assert.ok(!trace(parse('>Br ... ...'), 0).won);
assert.ok(trace(parse('.o. >so ...'), 0).won);
assert.throws(() => parse('>P ..'), /pair/);
assert.throws(() => parse('PP PP'), /pair/);
const transfer = trace(parse('>RP.. ..... P..r. ..... .....'), 0);
assert.ok(transfer.won);
assert.deepEqual(transfer.lines.map(l => [l.x, l.y, l.color]), [
  [0,0,'o'], [1,0,'r'], [0,2,'r'], [1,2,'r'], [2,2,'r'], [3,2,'r'], [4,2,'r'],
]);
// Enter the right gate, emerge at the left and re-enter the splitter.
// The straight branch still reaches its receiver.
const gateLoop = trace(parse('..o.. ..... P.s.P ..^.. .....'), 0);
assert.ok(gateLoop.won);
assert.equal(gateLoop.lines.length, 8);
assert.ok(gateLoop.lines.some(l => l.x === 0 && l.y === 2 && l.dx === 1));
assert.equal(gateLoop.lines.length, new Set(gateLoop.lines.map(l => JSON.stringify(l))).size);
// A red beam cannot pass through the other emitter to reach the triangle.
assert.ok(!trace(parse('>Rvr .... ..o. ....'), 0).won);
const shared = parse('.v. >mo .o.');
assert.deepEqual(solution(shared), [0]);
assert.equal(trace(shared, 0).lit.size, 0);
assert.equal(trace(shared, 1).lit.size, 2);
// Opposing beams sharing one mirror swap destinations on a single turn.
// The same paths are occupied in both states; only the colors change.
const swap = parse('..r.. ..... >RmB< ..... ..b..');
assert.ok(trace(swap, 0).won);
assert.equal(trace(swap, 1).lit.size, 0);
assert.deepEqual(solution(swap, 1), [0]);
// A splitter sends light around the rectangle and back through itself.
// Second pass must revisit the neutral path as red, without double counting.
const loop = trace(parse('.m.RM .o... >s..r ...b. .M..m'), 0);
assert.equal(loop.lit.size, 2);
assert.ok(!loop.won);
assert.ok(loop.lines.some(l => l.x === 1 && l.y === 1 && l.color === 'r'));
