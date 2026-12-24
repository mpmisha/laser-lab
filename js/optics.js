// m = mirror, s = splitter. Lowercase rises /, uppercase falls \.
// R/B dye the beam; r/b require that dye; o accepts any light.
// >v<^ emit neutral light. Paired P gates preserve direction and color.
// Layout followed by ALL winning masks (bit i flips turns[i], row-major).
// Fixed offline; tests/levels.mjs independently checks every configuration.
const campaign = [
  // 1–12 · 6×6
  ['..o... ...... >.M... ...... ...... ......', 1],
  ['...... .M..o. ...... >M.... ...... ......', 3],
  ['.M.m.. ...... ...o.. ...... >M.... ......', 7],
  ['...... ....o. M.m... ...... M...M. ..^...', 11],
  ['...o.. ...... >..So. ...... ...... ......', 1],
  ['.o..o. ...... ...... >S..M. ...... ......', 3],
  ['.M.o.. ...... >S..So ...... .o..M. ......', 11],
  ['...r.. ...R.. >..M.. ...... ...... ......', 1],
  ['.m.Rm. .b.... .B..r. ...... >M.... ......', 6],
  ['.M.R.r ...... >S..so ...... ....B. ....b.', 7],
  ['.M.R.m .....r >S.s.o ...... .b.B.. .M.M..', 43, 47],
  ['.M.R.M .....r ....r. >S.s.o ...B.. .b.MmM', 125],
  // 13–36 · 7×7
  ['..M.R.m ......r ....... >.S..so ..b.MBM ..M.bM. ..rRM..', 443, 447],
  ['mR..S.m ....... .M.B.m. ....R.. ....... m....M. bM..r.^', 254],
  ['.bB...m .M....S .....o. M....s. m.R.r.. >.....m .mo..M.', 443],
  ['vMm..o. s..R..m s....m. ....... .R..... BrB.... b.m...M', 223],
  ['.m....< m.....m ..M...s ....... .m.R..M m....Bb ..m...r', 508],
  ['.M..s.m M.R..r. ....B.. S....b. m...S.. r.R...m .^..b..', 127],
  ['>Bs...m M..Mr.. S....b. ...b... o...R.. M.....M ..m.M..', 471],
  ['.vMSR.m M...Bb. ....... ...r... ....... M.M.... .m..B.M', 239],
  ['r...m.. .M....M M.RrR.. m...s.. ....... b.B...m .m..s.<', 443],
  ['.m..mbr M...S.R ....B.. s.....M B...b.. m....M. .^.....', 254],
  ['..b.m.m m....m. R.B.... r...... >...M.. ..m...S .roR.sM', 506],
  ['vmBSRSm ......B ....... ...mrb. ....... m...R.M .m....b', 254],
  ['M..m..b Rrm...M s....m. .R..... B...... .M.s..< b.mB.M.', 955],
  ['.M.smMm ....R.. r...m.. ....... ....... b...B.M .^.m.M.', 479],
  ['.bsB.om ..R...R >.....m r....m. M.....m mB..b.. ..m..SM', 1018],
  ['v..m..m .MS...s BR.br.. ....... m.....M .s..M.. .rb....', 510],
  ['m...s.m .Mm..r. ....... .m....m ..B..R. m.....< ..b.mM.', 958],
  ['M...mb. SBb.... RM...M. .B..... m.....m .m....S ....^.r', 507],
  ['.b.S.Bm .M..Rr. ....... >..o.m. b..M... M.....m ms...m.', 447],
  ['.v.b.Mr M.....M ....... m.B..s. .....R. .m...M. ...m..M', 507],
  ['r.M..m. S.....r .M....< .....r. .m....m M.SR..S b.B...M', 831],
  ['M...m.. .M.B.mr ......R .....R. s.....M S....M. om.b^..', 447],
  ['>.....m .M..oM. ...b... M...Rm. .S.M... m....r. .mB...M', 1003],
  ['.v..M.M M.r.... ...b.m. .....B. ....... m.....S .m.RSMr', 509],
  // 37–60 · 8×8 · paired emitters share a mirror
  ['.v...b.. >mR.s.r. ........ ....B... .B...... ....m..m r...R..m .m...M..', 111],
  ['....M.sm rR.....S ........ .bo..B.M .m..m..< ....^... r..R..m. oM......', 351],
  ['M......< ......b. .mbM...m .......b RSR....r ........ .B.B.... mS.SB.M.', 509],
  ['bBm.v... ...b.... m......r ....B... m...m.m. M.m.R... R...^... m..s..M.', 957],
  ['.rM....M .S...mvB rs.....s .....B.. ......RR M.....MM ..R..bB. r.r...^.', 509],
  ['..vm..mr r....Rs. .b..B.S. ........ .M.....s .o...... ...mR..M .rm...M.', 1014],
  ['M......b BvM....b .R.r.... mM....m. .B...... ..m...S. ...R.... .^.M..M.', 383],
  ['...M.b.. .vr.m... ....R... .R...... Mm....BM .Bb....S .^..m..S b..m...m', 495],
  ['.r.M.S.r .....B.. >.....m. b....... B....... m.....S. .....m.b .m.sR.M.', 509],
  ['M.sMv... ...R.... ..s..R.r .>..mRrb .oM..... m...M... ........ ...Mo.BM', 763],
  ['.M....m. .....v.. ....r... .....B.. rs.S.M.m .....Rr. b......M ...mM^..', 495],
  ['.M....Rm MSb..m.. .B...... ........ S.....M. ..r...S. ........ rm...Mr^', 927],
  ['mm..v..r ..>.mRsM .....bB. ........ ........ .m....M. m....M.. ....m.Bb', 1022],
  ['m..m.b.. o.r.m... ........ ....R... m...S..m ..b....S >.RMB.<. r..M.m.M', 1918],
  ['r.RMrMR< .b.B.... .S.....m .......R ...S..r. ........ ...Rm..M bs.sBM..', 1022],
  ['r..m.... .m.....b ........ ..v..... ..B.r... M.M...M. ..R.m.S. mM^m..M.', 2029],
  ['....mr.. .......r MSm..... .R...... Rm....r. m......M .>.BmR<. b.s.M...', 1022],
  ['MB.m.v.. ........ S......m .M....r. m..ob... ms..RM.. B....... m.RSr..b', 1979],
  ['.vM..Sm. .....m.o ........ ....r... Mm...<.. B...R... ..m.M... bm....M.', 991],
  ['..M.R.m. .r..r... b....m.. M.m<.... ..^..... ....R... .M.RsBMr m...SSBb', 1887],
  ['.M..mr.. osS....m ........ ....BR.. M......s o...b... ..m..M.. >......m', 511],
  ['.MRo..m. ...M.m.. .....r.. m.....M. ...R..v. .m....m< ...m..S. mB...bo.', 1903],
  ['.m..mrv. M....M.b S..r..R. ms....MM ......B. ........ ......^. ....m..r', 1022],
  ['.M.s..m. M.S..m.. ...R..B. ....b... ....B... ...r.... mS.....m ..M.m^bo', 511],
  // 61–90 · 9×9 · linked gates, first with one emitter
  ['>RP.M..M. ......... ..M...r.. ......... P.r.S...m ......... ......... b....B.m. ..m.....M', 221],
  ['...M....< ..M.o.M.r .....b... ..m..MB.. b.BS..... b....B..s ......... P.......m ...mR.S.P', 891],
  ['b.......P .M.Rs.m.. BB...v... PbrR....s ......... ....R.... ...>.m..M .....s.o. .r..MmM..', 1021],
  ['M.....m.. s......sm m....mR.. r...R.s.. >.....m.. .r.....B. .......b. ........r .m...m...', 767],
  ['r.R.....M ....P.... b.S.....s .>.RmB.<. ......r.. ......... ....s..mP .bM.s...r ....m.Mr.', 1022],
  ['..M..M..r ......... ...r.s... .M..BS... .s.....m. .b...o.bR >RMB..<.. ..m.....M ..b.BM...', 2041],
  ['...MB..br P..s..... ........R M.......s ......... ....M...M s.......m R....b.Bm r..^m..P.', 767],
  ['....b.... .M......m ......... .S.s...mR >M....M.. ....B.... r.RSm..Mr b...B.m.. .^.o.....', 959],
  ['...v..... ..>m....m bm.R..... ..b.B...S M.SM.P... ......... ......... r.PbB...M bs..Bm...', 511],
  ['m.R.....m B...b.bb. s....s.M. R.....B.. r........ mo....S.M ......... m.......< .b..sM...', 2014],
  ['b......b. mm...P... M....s... m.......b .P.>RmB.< r....S... r....S... ......... .....mBm.', 511],
  ['.o..v...o .S......m .S...Bb.. >...ms.Rr .....R... ......... .m......M M..B.M... b...m...M', 1981],
  ['.m.PvM..m ......... .....R... ......... ......... M.......s .....rPsM s..B..bR. om..M..r.', 1022],
  ['mr.M...m. ....r.... S...mv... S.......r ......... .....R.B. m....MRSm ...o.B..B ...mb^..b', 2030],
  ['...P....b >..M.Bm.. or.^MB.sM s...Mr... P........ ......R.. ......... ......... rs...sMb.', 991],
  ['>.sR....m ......r.. .r.Rm.... m.......s B........ .M....M.. ..s..B.b. b.m.M.... .m......M', 4071],
  ['.vr..Pom. ...bB..sr ......... MM..<...R ..R...... .s......M s......M. .BM..M... PmR.....r', 1791],
  ['.MRmvbBM. .S....mSr .B.....R. ....R.... rs..M.om. ...rB.... b.......m ......... ....^.m.M', 3835],
  ['MsmM..mr. .......R. .m..R...r ......... ......... ....P..m. ...b..SRr ..s.....P ^.mB..M..', 1983],
  ['b..M.m... ..m...SRr B...v.... m...M...< ......... .....Bbb. ..B.Rs.Sb ..msM.... ..b..M...', 4083],
  ['.....b..P ......... r.....R.s b.....bv. .M..m.... .......R. m.B....MM ..b.SSMB. .Pm.M..^.', 1983],
  ['.M.MMB..b ...m....< .......r. ......... M...s...m s...R.r.. ......... S.o..R.M. om......M', 3837],
  ['M.S..m... ......... ......... ....PSbMm ........B .b......M ....M...P b>.BMR..< ..b.M..Sr', 1535],
  ['...v..bb. ....m.S.m ...R....b M.Sm....m ...B..... ........r ...^..... ..m.....m m...s..Mb', 3070],
  ['...v..... .r...M... .MRM.RP.. ......... M....s..b R.......B m......r. .s....SmP .r.b.sBM.', 2046],
  ['...m...sm ..r...b.R ........r >..Ms...M ..R...... MBs....B. o..^..... b......b. ..m.M.mBM', 4062],
  ['......P.. ..r...S.m M......RS ....M...m ...>.BMR< ..m...Sb. .......P. ...bb.... m.BM..r..', 2015],
  ['mS......m ..bm..r.. ...mB.s.. ......R.. .....o... ..b....BS m.....M.. >.......M .m...M...', 4030],
  ['rR...Pv.b ..M.rM.BM .r....... ......R.. ...P..m.m .S...mB.. ......... ......^rS .ms.....M', 1983],
  ['..MR...r. ...b...v. ..B..r... ...B..... M...S..M< R...o..sM ...S.M..B s..MR..Rb m.m.r..r.', 2015],
  // 91–120 · 10×10 · three emitters, then combined mechanisms
  ['.M.....sBb ........v. ..M......< .......... m.......M< .......rR. R......... ..m.B....m .m......MR r........r', 503],
  ['........bb ........o. .vb......s M.S.R....S m.....B.M. MM...<.... .m...R..rB .......... ..r....... m........m', 1015],
  ['b......m.. .b.v..b.mr .m.....s.. ..P....s.. ...R...... .M.M...MB. ...BbP.... .......... .S......SM .r.^......', 1791],
  ['.rr..v..v. m.MbB.S.M< .......... ....PR.... ....m....m .m..m....R .........r m....mP... .......... r...s.R.M.', 3582],
  ['....m...br >..BMR<... M..S.....s .......... ....s.ss.M ......B... B.....b... m....R...r ....r..r.. ...m.....r', 2046],
  ['.brM....mb .S.......M .......... M.....mPR. ...B..R... ..mS..s.r. S.B.....b. P......... .mo..BS... ......r^..', 3711],
  ['>......m.. MbM.B...b. ..s.....r. ...P.Bm... .......... ......s..b m.....M... >RMB..<... .......... b.M....mP.', 2039],
  ['M...M..b.. r...RM...r >...m...sm ....^R.... b.......BB .......... .......... ....b....M m....s.sS. ....b...M.', 4085],
  ['.b.bb..... ........v. .B..Ss.s.b ...ms..... ........RP M.......MM ....P...B. .....Mb... .m.R...M^. r.........', 1791],
  ['.....r.... rRP....Msr ....v..... .......... .....o...r ..MmRM...s P...m..MsM ...BB...Mr ...m....b. ..^.^.....', 3055],
  ['r....R...m b...S.S..s b.......m. .......... >....B...M .......... ..b...S... ......S.M. ....mR...r ..b...M...', 1919],
  ['.M....m... PSsMM...sP ...b.....b .......... >..RmB.<.. .......... .r..m..... .......... ......ms.M ..b....bb.', 3823],
  ['r....M...m .......bb. R.......B. mP.....B.. .......... .......Sm. .M..b..... ..>.BMR.<. .m.......M r....MPs.<', 2031],
  ['M........M r..m...ssM rS.s...... .......... .......... >.RMB.<.o. r......M.. .m.......r ........r. b..M......', 4089],
  ['.v.......r >m..P..... M..Rm..... .........R m......r.. .......... P..R.s.r.. ..r..S.M.M .S..S..SBb .o...r....', 1791],
  ['.M....mv.. .R.M.....P .........b ......B..B osP......M ..M..R...r ......m..m ..M....s.. .m.m<....b ...^...mRr', 7423],
  ['..Ms...Bbr .......... .......... ..S.....m. ....b.B..s rm........ ...s.....m .m.M...... >BmR<...r. ..m..R...r', 3967],
  ['MsSSR.Pv.. .B....>m.m .br....R.. .P.......S ..M.m..... ..B..r.... .......... ..b..M.M.. ....m..oRM r..r......', 7677],
  ['M....m.... brR......m >..s.....M .>..BMR.<. .......b.. ....b...M. .......... .....B...P r.RM.s..M. .....P.m.M', 4031],
  ['......v... ..>...ms.m rr........ ...rbBSRb. .......... .......... ms.s...S.. o......B.. m........m b....BMMM.', 5631],
  ['.....b.M.r ..M......< .......R.. .b....Ss.m ....P....B .......... .....B..r. oSM.....R. .P..ss...M ....o.m.M.', 3839],
  ['.M....m... M...rP.s.b ......R... .......... m..R..oMv. ...r....R. m......SMP m...m..BB. ......rb.. .^.MM...^.', 6079],
  ['r...mM..Rr r...s.v... .......... ...>..m.sm .......... .......... ....R..... ....M....M b.B..s.... .b.B.sM.mo', 4031],
  ['PRs...s..M .......... ..B.b...m. ...v...... .>.m.P.... ..M.....MB M....m.... .....B.... b.....sr.. r.RMrsM..b', 8155],
  ['rmB.bM...m .m.....m.R ...b.....r R.P..m..<. ...B.^.... .......R.. m..s..S.P. .bm....... ..m....sB< r..R..M...', 8190],
  ['.rM.....mo .Rs....s.M .......... .M..o...s. ..B....... br...m.s.m B.b....... .b....B..M .......B.. m....sRm^.', 8159],
  ['.MB.m.o... .....MM... ......rr.. .......... .......... .......... .b........ P.sR.m..<. M..m.^.mP. r.mSS.S..r', 8175],
  ['.v..M....m M.obmBSm.. m.P....... .........b M.M...r... .......... ....>.BmR< b......... .......... PMMs...M..', 14079],
  ['...M....m. ..r..R.m.. ..M....m.< ...R...... .......... ..m..Bb^.. MSRs...S.< .......B.. m.....B..b .r....bMMr', 4095],
  ['..v.r.MBb. r.B.Rrs.Mm mSm..P.... ..R....... ..^..b.... ....mo...M ...r..s.B. rS........ .M....M... .P...m..^.', 6143],
];

const winners = new Map();
export const levels = campaign.map(([layout, ...masks]) => {
  const level = parse(layout);
  winners.set(level.cells, masks);
  return level;
});

export function parse(layout) {
  const rows = layout.split(' ');
  const n = rows.length;
  if (rows.some(row => row.length !== n)) throw Error(layout);
  const cells = rows.join('');
  const gates = cells.match(/P/g)?.length ?? 0;
  if (gates !== 0 && gates !== 2) throw Error('Gates must form one pair');
  const sources = Array.from(cells.matchAll(/[>v<^]/g), match => match.index);
  const turns = Array.from(cells.matchAll(/[mMsS]/g), match => match.index);
  const targets = Array.from(cells.matchAll(/[orb]/g), match => match.index);
  return { n, cells, source: sources[0], sources, turns, targets };
}

export function falling(level, at, mask) {
  return /[MS]/.test(level.cells[at]) !== Boolean(mask & (1 << level.turns.indexOf(at)));
}

// Every emitter absorbs incoming light. Each outgoing ray can be expanded
// once, even when two branches rejoin or a filter feeds back into a loop.
export function trace(level, mask) {
  const { n, cells, sources = [level.source], targets } = level;
  const queue = sources.map(at => [at, '>v<^'.indexOf(cells[at]), 'o']);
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
    if (outside) continue;
    const tile = cells[next];
    if ('>v<^'.includes(tile)) continue;
    if (tile === 'P') {
      // Resume at the exit, not the entrance: no line joins the two gates.
      const first = cells.indexOf('P');
      queue.push([next === first ? cells.lastIndexOf('P') : first, direction, color]);
      continue;
    }
    if (tile === 'o' || tile === color) lit.add(next);
    if (/[mMsS]/.test(tile)) {
      queue.push([next, direction ^ (falling(level, next, mask) ? 1 : 3), color]);
      if (/[mM]/.test(tile)) continue;
    }
    queue.push([next, direction, /[RB]/.test(tile) ? tile.toLowerCase() : color]);
  }
  return { lines, lit, won: lit.size === targets.length };
}

// Each tap toggles one independent bit. The differing bits to the nearest
// winning mask are therefore an exact shortest path, even after a detour.
export function solution(level, mask = 0) {
  const goals = winners.get(level.cells);
  if (goals) {
    let best = null;
    for (const goal of goals) {
      const delta = goal ^ mask;
      const path = [];
      for (let i = 0; i < level.turns.length; i++) {
        if (delta & (1 << i)) path.push(i);
      }
      if (!best || path.length < best.length) best = path;
    }
    return best;
  }

  // Custom layouts passed through parse() have no precomputed masks.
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
