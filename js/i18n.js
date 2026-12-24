const strings = {
  title:['Laser Lab','מעבדת הלייזר'], settings:['Settings','הגדרות'],
  sound:['Sound','צליל'], vibrate:['Vibration','רטט'], close:['Close','סגירה'],
  back:['← Back to Games','חזרה למשחקים →'], board:['Board','לוח'],
  undo:['Undo','ביטול'], reset:['Reset','איפוס'], hint:['Hint','רמז'],
  next:['Next level','השלב הבא'], levels:['Levels','שלבים'], level:['Level','שלב'],
  complete:['Level complete!','השלב הושלם!'], choose:['Choose level','בחירת שלב'],
  view:['View solution','הצגת הפתרון'],
  size:['Board size','גודל הלוח'], cleared:['Levels completed','שלבים שהושלמו'],
  lit:['Lit','דולק'], dark:['Unlit','כבוי'], done:['Completed','הושלם'],
  mirror:['Mirror','מראה'], splitter:['Splitter','מפצל'],
  up:['Rises to the right','עולה ימינה'], down:['Falls to the right','יורדת ימינה'],
  row:['Row','שורה'], column:['Column','עמודה'], source:['Laser','לייזר'],
  '>':['Right','ימינה'], 'v':['Down','למטה'], '<':['Left','שמאלה'], '^':['Up','למעלה'],
  target:['Receiver','קולט'], filter:['Filter','מסנן'],
  o:['Star','כוכב'], r:['Red triangle','משולש אדום'], b:['Blue diamond','מעוין כחול'],
  start:['Tap the mirror to light the star.','הקישו על המראה כדי להדליק את הכוכב.'],
  turn:['Turn the mirrors to guide the light.','סובבו את המראות כדי לכוון את האור.'],
  split:['Purple splitters send light both straight and around a corner.','המפצלים הסגולים שולחים אור ישר וגם הצידה.'],
  dye:['Square filters change the light. Match the shapes!','המסננים המרובעים משנים את האור. התאימו צורות!'],
  all:['Light all the round receivers at once.','הדליקו את כל הקולטים העגולים יחד.'],
  multiple:['Use all the lasers. Beams stop at lasers.','היעזרו בכל הלייזרים. הקרניים נעצרות בלייזרים.'],
  gate:['Linked brass gate','שער פליז מקושר'],
  gates:['Light enters one gate and leaves the other in the same direction.','האור נכנס בשער אחד ויוצא מהשני באותו כיוון.'],
  suggest:['Turn the outlined piece.','סובבו את החלק המסומן.'],
  won:['All lit!','הכול דולק!'], finish:['You lit every level!','הדלקתם את כל השלבים!'],
  rules:['Tap a line or press Enter to turn it. Purple splits light. Squares change its color. Light all round receivers at once. Stars take any color; match the other shapes. Beams pass through receivers. Lasers shine together and stop incoming beams. Paired gates keep the beam’s color and direction.',
    'הקישו על קו או לחצו על Enter כדי לסובב אותו. סגול מפצל את האור. ריבועים משנים את צבעו. הדליקו יחד את כל הקולטים העגולים. כוכבים מקבלים כל צבע, ולשאר התאימו צורה. הקרניים עוברות דרך הקולטים. הלייזרים מאירים יחד ועוצרים קרניים שפוגעות בהם. זוג שערים שומר על צבע הקרן ועל כיוונה.'],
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
