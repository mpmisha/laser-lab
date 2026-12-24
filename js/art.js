import { falling } from './optics.js';

const paint = { o:'#ffcc39', r:'#ff6371', b:'#4bdcff' };
const definitions = `<defs>
  <linearGradient id="brass" x2=".3" y2="1">
    <stop stop-color="#fff6b7"/><stop offset=".37" stop-color="#ffce57"/>
    <stop offset=".78" stop-color="#e88528"/><stop offset="1" stop-color="#ffbd4d"/>
  </linearGradient>
  <linearGradient id="ruby" x2="0" y2="1">
    <stop stop-color="#ffb074"/><stop offset=".4" stop-color="#ff694e"/><stop offset="1" stop-color="#bd362c"/>
  </linearGradient>
  <radialGradient id="shine"><stop stop-color="#fff979"/><stop offset="1" stop-color="#ffdc53" stop-opacity="0"/></radialGradient>
  <path id="star" d="M0-22 7-8 22-6 11 5 14 20 0 13-14 20-11 5-22-6-7-8Z"/>
  <path id="diamond" d="M0-21 18 0 0 21-18 0Z"/>
  <path id="triangle" d="M0-20 20 16H-20Z"/>
  <path id="spark" d="M0-11Q1-1 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11"/>
  <g id="peg">
    <circle cy="2" r="5" fill="#c0ffe3" opacity=".21"/>
    <circle r="5" fill="#072c2c" opacity=".65"/>
  </g>
</defs>`;

function emitter(tile) {
  return `<g class="emitter" transform="rotate(${'>v<^'.indexOf(tile)*90})" stroke="#492520" stroke-width="4">
    <rect x="-39" y="-24" width="57" height="57" rx="16" fill="#722e22"/>
    <rect x="-39" y="-30" width="58" height="56" rx="16" fill="url(#ruby)"/>
    <path d="M-29-21H4" stroke="#ffdfaa" stroke-width="5"/>
    <path d="M-30-6V10M-22-6V10" stroke="#a42b2c"/>
    <rect x="8" y="-23" width="22" height="43" rx="5" fill="url(#brass)"/>
    <path d="M15-14V10" stroke="#fff3ae"/>
    <path d="M30-15Q46 0 30 15Z" fill="#fff7bd"/>
    <path d="M-12-10 0 0-12 10Z" fill="#fff6c3" stroke="none"/>
    <circle cx="38" r="18" fill="url(#shine)" stroke="none"/>
    <circle cx="38" r="5" fill="white" stroke="none"/>
  </g>`;
}

// Matching open doorways, with no directional arrow: either gate can be the exit.
function gate() {
  return `<g class="gate" stroke-linejoin="round">
    <path d="M-37 34V-7Q-37-41 0-41T37-7V34Z" fill="#112e37" stroke="#40201b" stroke-width="7"/>
    <path d="M-30 31V-7Q-30-34 0-34T30-7V31" fill="none" stroke="url(#brass)" stroke-width="14"/>
    <path d="M-15 26V-5Q-15-19 0-19T15-5V26" fill="none" stroke="#74fff1" stroke-width="6"/>
    <path d="M-11-42H11L7-25H-7Z M-40 23H-20V36H-40Z M20 23H40V36H20Z"
      stroke="#542e1e" stroke-width="3" fill="url(#brass)"/>
  </g>`;
}

function mirror(split, down, departures) {
  return `<g transform="rotate(${down?45:-45})">
      <path d="M-43 0H43" stroke="${split?'#492966':'#103639'}" stroke-width="${split?20:14}"/>
      <path d="M-43 0H43" stroke="${split?'#cd95ff':'#c6fbff'}" stroke-width="${split?14:9}"/>
    </g>
    ${split ? departures.map(({dx,dy}) => `
      <g transform="rotate(${Math.atan2(dy,dx)*180/Math.PI})">
        <path d="M5-3H19V-9L31 0 19 9V3H5Z" stroke="#492966" stroke-width="2" fill="white"/>
      </g>`).join('') : ''}`;
}

function lens(tile, lit) {
  const color = paint[tile.toLowerCase()];
  const shape = {o:'star',r:'triangle',b:'diamond'}[tile.toLowerCase()];
  if (/[RB]/.test(tile)) return `
    <rect x="-29" y="-25" width="58" height="58" rx="13" fill="#562e1e"/>
    <rect x="-29" y="-30" width="58" height="58" rx="13" fill="${color}" stroke="#422423" stroke-width="4"/>
    <path d="M-23-14Q-23-24-13-24H14" fill="none" stroke="white" opacity=".8" stroke-width="4"/>
    <use href="#${shape}" transform="scale(.83)" fill="#193946" stroke="white" stroke-width="3"/>`;
  return `${lit?'<circle r="58" fill="url(#shine)"/>':''}
    <circle cy="5" r="34" fill="#8f4727" stroke="#382421" stroke-width="4"/>
    <circle r="34" fill="url(#brass)" stroke="#40201b" stroke-width="4"/>
    <circle r="26" fill="${lit?'#fffbd2':'#193638'}" stroke="#794028" stroke-width="3"/>
    <use href="#${shape}" fill="${lit?color:'#233536'}" stroke="${lit?'#67341c':color}" stroke-width="5"/>
    ${lit?`<use href="#spark" x="-32" y="-31" fill="white"/>
      <circle cx="26" cy="23" r="15" fill="#19734d" stroke="#ffefaf" stroke-width="3"/>
      <path d="M18 23 24 29 34 17" fill="none" stroke="white" stroke-width="5"/>`:''}`;
}

function rays(lines) {
  // Layer the halo underneath all cores so crossings remain crisp.
  const paths = lines.map(({x,y,dx,dy,outside,color}) => {
    const distance = outside ? 48 : 100;
    const start = `${100*x+50} ${100*y+50}`;
    return { color, d:`M${start}l${dx*distance} ${dy*distance}` };
  });
  const beams = [[26,.1],[16,.26],[9,1],[3,1]].map(([width,opacity]) =>
    `<g stroke-width="${width}" opacity="${opacity}">${paths.map(({color,d}) =>
      `<path d="${d}" stroke="${width===3?'#fffde2':paint[color]}"/>`).join('')}</g>`).join('');
  // Stamp the filter's shape between cells, including on short runs.
  const marks = lines.filter(line => !line.outside && line.color !== 'o').map(({x,y,dx,dy,color}) =>
    `<use href="#${color==='r'?'triangle':'diamond'}" transform="translate(${100*x+50+50*dx} ${100*y+50+50*dy}) scale(.36)"
      stroke="${paint[color]}" stroke-width="6" fill="#103639"/>`);
  return beams + marks.join('');
}

export function draw(svg, level, mask, result, tapped) {
  const { n, cells } = level;
  const side = n*100;
  svg.setAttribute('viewBox',`0 0 ${side} ${side}`);
  let board = '', toys = '';
  for (let i = 1; i < n; i++) {
    board += `<path d="M${100*i} 6v${side-12}M6 ${100*i}h${side-12}" stroke="#a5ffdf" stroke-opacity=".15" stroke-width="2" stroke-dasharray="4 8"/>`;
  }
  Array.from(cells).forEach((tile, at) => {
    const place = `translate(${at%n*100+50} ${Math.floor(at/n)*100+50})`;
    if (tile === '.') {
      board += `<use href="#peg" transform="${place}"/>`;
      return;
    }
    const turns = /[mMsS]/.test(tile);
    const departures = /[sS]/.test(tile) ? result.lines.filter(line => line.x + line.y*n === at) : [];
    const piece = '>v<^'.includes(tile) ? emitter(tile)
      : tile === 'P' ? gate()
      : turns ? mirror(/[sS]/.test(tile),falling(level, at, mask),departures)
      : lens(tile,result.lit.has(at));
    const shadow = turns ? '' : '<ellipse cy="10" rx="42" ry="37" fill="#031919" opacity=".37"/>';
    toys += `<g transform="${place}">${shadow}
      <g class="${at === tapped?'seat':''}">${piece}</g></g>`;
  });
  svg.innerHTML = `${definitions}<g stroke-linecap="round" stroke-linejoin="round">${board}${rays(result.lines)}${toys}</g>`;
}
