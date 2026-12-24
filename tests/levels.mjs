import assert from 'node:assert/strict';
import { levels, parse, trace, solution } from '../js/optics.js';

assert.ok(levels.length >= 12);
assert.equal(new Set(levels.map(l => l.cells)).size, levels.length);
for (const [i, level] of levels.entries()) {
  assert.match(level.cells, /^[.mMsSoRBrb>v<^]+$/);
  assert.equal(level.cells.match(/[>v<^]/g).length, 1);
  assert.ok(level.targets.length);
  assert.ok(!trace(level, 0).won);
  const moves = solution(level);
  assert.ok(moves?.length, `unsolvable: ${i+1}`);
  const mask = moves.reduce((state, turn) => state ^ (1 << turn), 0);
  assert.ok(trace(level, mask).won);
  let wins = 0;
  for (let state = 0; state < 2 ** level.turns.length; state++) {
    const result = trace(level, state);
    assert.ok(result.lines.length <= 12 * level.cells.length);
    assert.equal(result.won, level.targets.every(at => result.lit.has(at)));
    if (result.won) {
      wins++;
      assert.ok(state.toString(2).replaceAll('0','').length >= moves.length);
    }
  }
  console.log(`Level ${i+1}: ${wins} solutions; minimum ${moves.length}; tap cells ${moves.map(j => level.turns[j])}`);
}
assert.ok(trace(parse('>oo ... ...'), 0).won);
assert.ok(trace(parse('>RrBb ..... ..... ..... .....'), 0).won);
assert.ok(!trace(parse('>Br ... ...'), 0).won);
assert.ok(trace(parse('.o. >so ...'), 0).won);
// A splitter sends light around the rectangle and back through itself.
// Second pass must revisit the neutral path as red, without double counting.
const loop = trace(parse('.m.RM .o... >s..r ...b. .M..m'), 0);
assert.equal(loop.lit.size, 2);
assert.ok(!loop.won);
assert.ok(loop.lines.some(l => l.x === 1 && l.y === 1 && l.color === 'r'));
