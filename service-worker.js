const prefix = 'laser-lab-v';
const current = prefix + '6';
const shell = [
  './','./index.html','./styles.css','./manifest.webmanifest','./grain.svg',
  './icons/icon-180.png','./icons/icon-192.png','./icons/icon-512.png',
  './js/main.js','./js/art.js','./js/audio.js','./js/optics.js','./js/i18n.js','./js/telemetry.js',
];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(current);
  await cache.addAll(shell);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== current) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(current);
    return await cache.match(request, {ignoreSearch:true}) || fetch(request);
  })());
});
