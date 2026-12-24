// m = mirror, s = splitter. Lowercase rises /, uppercase falls \.
// R/B dye the beam; r/b require that dye; o accepts any light.
export const levels = [
  '..o.. ..... >.M.. ..... .....',
  '..... .M..o ..... >M... .....',
  '.M.m. ..... ...o. ..... >M...',
  '....o M.m.. ..... M...M ..^..',
  '...o. ..... >..So ..... .....',
  '.o..o ..... ..... >S..M .....',
  '.M.o.. ...... >S..So ...... .o..M. ......',
  '...r. ...R. >..M. ..... .....',
  '.m.Rm .b... .B..r ..... >M...',
  '.M.R.r ...... >S..so ...... ....B. ....b.',
  '.M.R.m .....r >S.s.o ...... .b.B.. .M.M..',
  '.M.R.M .....r ....r. >S.s.o ...B.. .b.MmM',
  '.M.R.m .....r >S..so .b.MBM .M.bM. .rRM..',
].map(parse);

export function parse(layout) {
  const rows = layout.split(' ');
  const n = rows.length;
  if (rows.some(row => row.length !== n)) throw Error(layout);
  const cells = rows.join('');
  const source = cells.search(/[>v<^]/);
  const turns = Array.from(cells.matchAll(/[mMsS]/g), match => match.index);
  const targets = Array.from(cells.matchAll(/[orb]/g), match => match.index);
  return { n, cells, source, turns, targets };
}

export function falling(level, at, mask) {
  return /[MS]/.test(level.cells[at]) !== Boolean(mask & (1 << level.turns.indexOf(at)));
}

// The emitter absorbs returning light. Each outgoing ray can be expanded
// once, even when two branches rejoin or a filter feeds back into a loop.
export function trace(level, mask) {
  const { n, cells, source, targets } = level;
  const queue = [[source, '>v<^'.indexOf(cells[source]), 'o']];
  const seen = new Set(), lit = new Set(), lines = [];
  for (const [at, direction, color] of queue) {
    const key = `${at}/${direction}/${color}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const x = at % n, y = Math.floor(at / n);
    const dx = [1, 0, -1, 0][direction], dy = [0, 1, 0, -1][direction];
    const outside = x+dx < 0 || x+dx >= n || y+dy < 0 || y+dy >= n;
    lines.push({ x, y, dx, dy, color, outside });
    const next = at + dy*n + dx;
    if (outside || next === source) continue;
    const tile = cells[next];
    if (tile === 'o' || tile === color) lit.add(next);
    if (/[mMsS]/.test(tile)) {
      queue.push([next, direction ^ (falling(level, next, mask) ? 1 : 3), color]);
      if (/[mM]/.test(tile)) continue;
    }
    queue.push([next, direction, /[RB]/.test(tile) ? tile.toLowerCase() : color]);
  }
  return { lines, lit, won: lit.size === targets.length };
}

// Breadth first over configurations gives a shortest hint from *any* position.
export function solution(level, mask = 0) {
  const queue = [[mask, []]], seen = new Set([mask]);
  for (const [state, path] of queue) {
    if (trace(level, state).won) return path;
    level.turns.forEach((_, i) => {
      const next = state ^ (1 << i);
      if (!seen.has(next)) {
        queue.push([next, [...path, i]]);
        seen.add(next);
      }
    });
  }
  return null;
}
