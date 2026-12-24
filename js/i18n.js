const strings = {
  title:['Laser Lab','מעבדת הלייזר'], settings:['Settings','הגדרות'],
  sound:['Sound','צליל'], vibrate:['Vibration','רטט'], close:['Close','סגירה'],
  back:['← Back to Games','חזרה למשחקים →'], board:['Board','לוח'],
  undo:['Undo','ביטול'], reset:['Reset','איפוס'], hint:['Hint','רמז'],
  next:['Next →','הבא ←'], levels:['Levels','שלבים'], level:['Level','שלב'],
  lit:['Lit','דולק'], dark:['Unlit','כבוי'], done:['Completed','הושלם'],
  mirror:['Mirror','מראה'], splitter:['Splitter','מפצל'],
  up:['Rises to the right','עולה ימינה'], down:['Falls to the right','יורדת ימינה'],
  row:['Row','שורה'], column:['Column','עמודה'], source:['Laser','לייזר'],
  target:['Receiver','קולט'], filter:['Filter','מסנן'],
  o:['Star','כוכב'], r:['Red triangle','משולש אדום'], b:['Blue diamond','מעוין כחול'],
  start:['Tap the mirror to light the star.','הקישו על המראה כדי להדליק את הכוכב.'],
  turn:['Turn the mirrors to guide the light.','סובבו את המראות כדי לכוון את האור.'],
  split:['Purple dials send light both straight and around a corner.','המפצלים הסגולים שולחים אור ישר וגם הצידה.'],
  dye:['Square filters change the light. Match the shapes!','המסננים המרובעים משנים את האור. התאימו צורות!'],
  all:['Light all the round receivers at once.','הדליקו את כל הקולטים העגולים יחד.'],
  suggest:['Turn the outlined dial.','סובבו את החוגה המסומנת.'],
  won:['All lit!','הכול דולק!'], finish:['You lit every level!','הדלקתם את כל השלבים!'],
  rules:['Tap a dial or press Enter to turn it. Purple splits the beam. Each square gives light a new color. Light all round receivers together: stars take any color, others need a matching shape. Light travels through them.',
    'הקישו על חוגה או לחצו על Enter כדי לסובב אותה. סגול מפצל את הקרן. כל ריבוע משנה את צבע האור. הדליקו יחד את כל הקולטים העגולים. כוכבים מקבלים כל צבע, ולשאר התאימו צורה. האור ממשיך דרך הקולטים.'],
};

const valid = lang => lang === 'en' || lang === 'he';
export const t = key => strings[key][document.documentElement.lang === 'he' ? 1 : 0];
export function localize(get, set, render) {
  function apply(lang, persist) {
    if (!valid(lang)) return;
    if (persist) set('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.title = t('title');
    document.querySelectorAll('[data-text]').forEach(el => el.textContent = t(el.dataset.text));
    document.querySelectorAll('[data-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.label)));
    render();
  }
  const url = new URLSearchParams(location.search).get('lang');
  const stored = get('lang');
  const detected = (navigator.languages || [navigator.language]).some(l => /^(he|iw)(-|$)/i.test(l)) ? 'he' : 'en';
  apply(valid(url) ? url : valid(stored) ? stored : detected, valid(url));
  window.addEventListener('message', event => {
    if (event.origin === location.origin && event.data?.type === 'playground:lang') apply(event.data.lang, true);
  });
}
