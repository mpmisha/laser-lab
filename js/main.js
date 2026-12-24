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
$('gear').onclick = () => { sync(); $('settings').showModal(); };
document.querySelectorAll('.close').forEach(btn => btn.onclick = () => btn.closest('dialog').close());
const hub = new URLSearchParams(location.search).get('hub');
if (hub) {
  try {
    const url = new URL(hub);
    if (url.origin === location.origin && /^https?:$/.test(url.protocol)) {
      $('back').hidden = false;
      $('back').onclick = () => {
        if (parent === window) location.assign(url);
        else parent.postMessage({type:'playground:back'}, url.origin);
      };
    }
  } catch { /* Invalid return URL: standalone mode. */ }
}

let index = Number(get('laser-lab.level')) || 0;
if (!Number.isInteger(index) || !levels[index]) index = 0;
let completed = Number(get('laser-lab.completed')) & ((1 << levels.length) - 1);
let mask = 0, history = [], hint = -1;
const choices = levels.map((_, i) => {
  const btn = document.createElement('button');
  btn.onclick = () => { $('picker').close(); start(i); };
  $('choices').append(btn);
  return btn;
});
function choose() {
  $('picker').showModal();
  choices[index].focus();
}
$('stage').onclick = $('levels').onclick = choose;
$('next').onclick = () => index === levels.length-1 ? choose() : start(index+1);
function start(i) {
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
    el.style.gridArea = `${Math.floor(at/level.n)+1} / ${at%level.n+1}`;
    if (turn < 0) el.setAttribute('role','img');
    else el.onclick = () => {
      history.push(mask);
      mask ^= 1 << turn;
      hint = -1;
      const won = render(at);
      audio.play(won ? 'clearSingle' : 'place');
      haptics.place();
    };
    $('pieces').append(el);
  });
}
function render(tapped) {
  const level = levels[index], result = trace(level,mask);
  const { won, lit } = result;
  if (won && !(completed & (1 << index))) {
    completed |= 1 << index;
    set('laser-lab.completed', completed);
  }
  choices.forEach((btn, i) => {
    const done = Boolean(completed & (1 << i));
    btn.classList.toggle('done',done);
    btn.setAttribute('aria-current', index === i);
    btn.setAttribute('aria-label', `${t('level')} ${i+1}${done ? ', '+t('done') : ''}`);
    btn.textContent = `${i+1}${done ? ' ✓' : ''}`;
  });
  $('stage').textContent = `${t('level')} ${index+1}`;
  $('count').textContent = `${lit.size} / ${level.targets.length}`;
  $('count').setAttribute('aria-label',`${t('lit')} ${$('count').textContent}`);
  $('undo').disabled = !history.length;
  $('reset').disabled = !mask && hint < 0;
  $('hint').hidden = won;
  $('next').hidden = !won;
  $('next').textContent = t(index === levels.length-1 ? 'levels' : 'next');
  document.body.classList.toggle('won',won);
  const guide = index === 0 ? 'start' : index < 4 ? 'turn' : index < 6 ? 'split' : [7,8].includes(index) ? 'dye' : 'all';
  $('tip').textContent = won ? `✦ ${t(completed === (1<<levels.length)-1 ? 'finish' : 'won')} ✦`
    : t(hint >= 0 ? 'suggest' : guide);
  draw($('scene'), level, mask, result, tapped);
  for (const el of $('pieces').children) {
    const at = Number(el.dataset.cell), tile = level.cells[at];
    let label;
    if (at === level.source) label = t('source');
    else if (/[RB]/.test(tile)) label = `${t('filter')}, ${t(tile.toLowerCase())}`;
    else if (/[orb]/.test(tile)) label = `${t('target')}, ${t(tile)}, ${t(lit.has(at)?'lit':'dark')}`;
    else label = `${t(/[mM]/.test(tile)?'mirror':'splitter')}, ${t(falling(level,at,mask)?'down':'up')}`;
    el.classList.toggle('suggest', at === hint);
    el.setAttribute('aria-label',`${label}, ${t('row')} ${Math.floor(at/level.n)+1}, ${t('column')} ${at%level.n+1}${at === hint ? ', '+t('hint') : ''}`);
  }
  return won;
}
$('undo').onclick = () => {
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
  // Any order reaches the same solution. Prefer a dial the beam already hits.
  hint = path.map(turn => level.turns[turn]).find(at =>
    lines.some(line => line.x + line.y*level.n === at));
  render();
  $('pieces').querySelector('.suggest').focus({preventScroll:true});
};
mount();
localize(get, set, render);
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./service-worker.js');
