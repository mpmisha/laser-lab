import './telemetry.js';
import { SoundPlayer, Haptics } from './audio.js';
import { levels, trace, falling, solution } from './optics.js';
import { draw } from './art.js';
import { localize, t } from './i18n.js';

const $ = id => document.getElementById(id);
const fallback = new Map();
function get(key) {
  try { return localStorage.getItem(key); } catch { return fallback.get(key); }
}
function set(key, value) {
  fallback.set(key, String(value));
  try { localStorage.setItem(key, value); } catch { /* Keep playing without storage. */ }
}
const prefs = {
  get isSoundEnabled() { return get('soundEnabled') !== 'false'; },
  get areHapticsEnabled() { return get('hapticsEnabled') !== 'false'; },
};
const audio = new SoundPlayer(prefs), haptics = new Haptics(prefs);
for (const event of ['pointerdown','touchstart','keydown']) {
  document.addEventListener(event, () => audio.unlock(), { passive:true, capture:true });
}
const toggles = { sound:'soundEnabled', vibrate:'hapticsEnabled' };
function sync() {
  for (const [id, key] of Object.entries(toggles)) $(id).setAttribute('aria-checked', get(key) !== 'false');
}
for (const [id, key] of Object.entries(toggles)) {
  $(id).onclick = () => {
    set(key, get(key) === 'false');
    sync();
    if (id === 'sound') audio.play('button');
    else haptics.pickUp();
  };
}
window.addEventListener('storage', sync);
$('gear').onclick = () => { cancelCompletion(); sync(); $('settings').showModal(); };
document.querySelectorAll('.close').forEach(btn => btn.onclick = () => btn.closest('dialog').close());
const hub = new URLSearchParams(location.search).get('hub');
if (hub) {
  try {
    const url = new URL(hub);
    if (url.origin === location.origin && /^https?:$/.test(url.protocol)) {
      $('back').hidden = false;
      $('back').onclick = () => {
        cancelCompletion();
        if (parent === window) location.assign(url);
        else parent.postMessage({type:'playground:back'}, url.origin);
      };
    }
  } catch { /* Invalid return URL: standalone mode. */ }
}

let index = Number(get('laser-lab.level')) || 0;
if (!Number.isInteger(index) || !levels[index]) index = 0;
// Keep the original zero-based selection. Store wins by displayed level number.
const progressKey = 'laser-lab.completed.v2';
function readProgress() {
  try {
    const ids = JSON.parse(get(progressKey) ?? 'null');
    if (Array.isArray(ids)) {
      return new Set(ids.filter(id => Number.isInteger(id) && id >= 1 && id <= levels.length));
    }
  } catch { /* Recover from the original save if possible. */ }
  const legacy = Number(get('laser-lab.completed'));
  const ids = new Set();
  if (Number.isInteger(legacy) && legacy > 0 && legacy < 8192) {
    for (let i = 0; i < 13; i++) {
      if (legacy & (1 << i)) ids.add(i+1);
    }
    set(progressKey, JSON.stringify([...ids]));
  }
  return ids;
}
const completed = readProgress();
let mask = 0, history = [], hint = -1, solved = false;
const groups = new Map();
levels.forEach(({ n }, i) => {
  if (!groups.has(n)) groups.set(n, []);
  groups.get(n).push(i);
});
for (const n of groups.keys()) {
  const btn = document.createElement('button');
  btn.dataset.size = n;
  btn.dir = 'ltr';
  btn.textContent = `${n}×${n}`;
  btn.setAttribute('aria-controls', 'choices');
  btn.onclick = () => showGroup(n);
  $('sizes').append(btn);
}
function labelPicker() {
  $('progress').setAttribute('aria-label', `${t('cleared')}: ${$('progress').textContent}`);
  const buttons = $('choices').children;
  $('range').querySelector('bdi').textContent = `${buttons[0].dataset.level}–${buttons[buttons.length-1].dataset.level}`;
  for (const btn of buttons) {
    btn.setAttribute('aria-label', `${t('level')} ${btn.dataset.level}${btn.classList.contains('done') ? ', '+t('done') : ''}`);
  }
}
function showGroup(n) {
  for (const btn of $('sizes').children) {
    btn.setAttribute('aria-pressed', Number(btn.dataset.size) === n);
  }
  $('progress').textContent = `✓ ${completed.size} / ${levels.length}`;
  $('choices').replaceChildren(...groups.get(n).map(i => {
    const btn = document.createElement('button');
    btn.dataset.level = i+1;
    btn.classList.toggle('done', completed.has(i+1));
    btn.setAttribute('aria-current', index === i);
    btn.textContent = i+1;
    btn.onclick = () => { $('picker').close(); start(i); };
    return btn;
  }));
  $('choices').scrollTop = 0;
  labelPicker();
}
// Both groups have five columns. Follow the visual direction of each row.
function moveFocus(event) {
  const buttons = Array.from(event.currentTarget.children);
  const pos = buttons.indexOf(event.target);
  const right = document.documentElement.dir === 'rtl' ? -1 : 1;
  const destination = {
    ArrowRight:pos+right, ArrowLeft:pos-right, ArrowUp:pos-5, ArrowDown:pos+5,
    Home:0, End:buttons.length-1,
  }[event.key];
  if (destination === undefined) return;
  event.preventDefault();
  buttons[destination]?.focus();
}
$('sizes').onkeydown = $('choices').onkeydown = moveFocus;
function choose() {
  cancelCompletion();
  showGroup(levels[index].n);
  $('picker').showModal();
  $('choices').querySelector('[aria-current=true]').focus();
}
$('stage').onclick = $('levels').onclick = choose;
const success = $('success');
let completionTimer;
function cancelCompletion() {
  clearTimeout(completionTimer);
  $('pieces').classList.remove('celebrate');
}
function celebrate() {
  $('pieces').classList.add('celebrate');
  completionTimer = setTimeout(() => {
    $('pieces').classList.remove('celebrate');
    if (solved && !document.querySelector('dialog[open]')) success.showModal();
  }, 1500);
}
window.addEventListener('pagehide', cancelCompletion);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancelCompletion();
});
function dismiss() {
  success.close();
  $('next').focus({preventScroll:true});
}
$('viewSolution').onclick = dismiss;
success.oncancel = event => {
  event.preventDefault();
  dismiss();
};
$('next').onclick = $('advance').onclick = () => {
  if (!solved) return;
  success.close();
  if (index === levels.length-1) choose();
  else start(index+1);
};
function start(i) {
  cancelCompletion();
  index = i;
  set('laser-lab.level', index);
  mask = 0;
  history = [];
  hint = -1;
  mount();
  render();
  $('pieces').querySelector('button').focus({preventScroll:true});
}
function mount() {
  const level = levels[index];
  $('pieces').replaceChildren();
  $('pieces').style.setProperty('--n',level.n);
  Array.from(level.cells).forEach((tile, at) => {
    if (tile === '.') return;
    const turn = level.turns.indexOf(at);
    const el = document.createElement(turn < 0 ? 'span' : 'button');
    el.dataset.cell = at;
    if (level.targets.includes(at)) el.classList.add('receiver');
    el.style.gridArea = `${Math.floor(at/level.n)+1} / ${at%level.n+1}`;
    if (turn < 0) el.setAttribute('role','img');
    else el.onclick = () => {
      if (success.open) return;
      const wasSolved = solved;
      history.push(mask);
      mask ^= 1 << turn;
      hint = -1;
      const won = render(at);
      if (won && !wasSolved) celebrate();
      audio.play(won ? 'clearSingle' : 'place');
      haptics.place();
    };
    $('pieces').append(el);
  });
}
function render(tapped) {
  const level = levels[index], result = trace(level,mask);
  const { won, lit } = result;
  solved = won;
  if (!won) cancelCompletion();
  if (won && !completed.has(index+1)) {
    completed.add(index+1);
    set(progressKey, JSON.stringify([...completed]));
  }
  $('stage').textContent = `${t('level')} ${index+1}`;
  $('count').textContent = `${lit.size} / ${level.targets.length}`;
  $('count').setAttribute('aria-label',`${t('lit')} ${$('count').textContent}`);
  $('undo').disabled = !history.length;
  $('reset').disabled = !mask && hint < 0;
  $('hint').hidden = won;
  $('next').hidden = !won;
  $('advance').textContent = $('next').textContent = t(index === levels.length-1 ? 'choose' : 'next');
  document.body.classList.toggle('won',won);
  const guide = level.cells.includes('P') ? 'gates' : level.sources?.length > 1 ? 'multiple'
    : index === 0 ? 'start' : index < 4 ? 'turn' : index < 6 ? 'split' : [7,8].includes(index) ? 'dye' : 'all';
  $('successMessage').textContent = t(completed.size === levels.length ? 'finish' : 'won');
  $('tip').textContent = won ? `✦ ${$('successMessage').textContent} ✦`
    : t(hint >= 0 ? 'suggest' : guide);
  draw($('scene'), level, mask, result, tapped);
  for (const el of $('pieces').children) {
    const at = Number(el.dataset.cell), tile = level.cells[at];
    let label;
    if ('>v<^'.includes(tile)) label = `${t('source')}, ${t(tile)}`;
    else if (tile === 'P') label = t('gate');
    else if (/[RB]/.test(tile)) label = `${t('filter')}, ${t(tile.toLowerCase())}`;
    else if (/[orb]/.test(tile)) label = `${t('target')}, ${t(tile)}, ${t(lit.has(at)?'lit':'dark')}`;
    else label = `${t(/[mM]/.test(tile)?'mirror':'splitter')}, ${t(falling(level,at,mask)?'down':'up')}`;
    el.classList.toggle('suggest', at === hint);
    el.setAttribute('aria-label',`${label}, ${t('row')} ${Math.floor(at/level.n)+1}, ${t('column')} ${at%level.n+1}${at === hint ? ', '+t('hint') : ''}`);
  }
  return won;
}
$('undo').onclick = () => {
  cancelCompletion();
  mask = history.pop();
  hint = -1;
  render();
  audio.play('button');
};
$('reset').onclick = () => {
  if (mask) history.push(mask);
  mask = 0;
  hint = -1;
  render();
  audio.play('button');
};
$('hint').onclick = () => {
  const level = levels[index];
  const path = solution(level, mask);
  const { lines } = trace(level, mask);
  // Any order reaches the same solution. Prefer a piece the beam already hits.
  hint = path.map(turn => level.turns[turn]).find(at =>
    lines.some(line => line.x + line.y*level.n === at));
  render();
  $('pieces').querySelector('.suggest').focus({preventScroll:true});
};
mount();
localize(get, set, () => {
  render();
  if ($('picker').open) labelPicker();
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js');
