// Only one job: if a page cannot be fetched because there is no internet, show the offline page.
// Nothing else is stored, so players always get the latest version of the site.
const PAGE = '/offline';
self.addEventListener('install', e => { e.waitUntil(caches.open('offline-1').then(c => c.add(PAGE))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(async () => {
    const saved = await caches.match(PAGE);
    return saved ? new Response(saved.body, { headers: saved.headers }) : Response.error();
  }));
});
