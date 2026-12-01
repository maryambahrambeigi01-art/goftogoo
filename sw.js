// Redirect worker: clear old caches, unregister, send clients to the new origin.
// This file lives on the previous GitHub Pages site so old links and old PWAs keep working.
const DEST = 'https://maryambahrambeigi.github.io/houppad';
const PREFIX = '/goftogoo';
function destURL(href) {
  try {
    const u = new URL(href, self.location && self.location.href);
    let path = u.pathname;
    if (path === PREFIX || path === PREFIX + '/') path = '/';
    else if (path.startsWith(PREFIX + '/')) path = path.slice(PREFIX.length);
    if (path === '/sw.js' || path === '/index.html' || path === '/404.html') path = '/';
    if (!path.startsWith('/')) path = '/' + path;
    return DEST + path + u.search + u.hash;
  } catch (e) {
    return DEST + '/';
  }
}
self.addEventListener('install', e => { e.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => caches.delete(k)));
    await self.registration.unregister();
    const clients = await self.clients.matchAll({ type: 'window' });
    await Promise.all(clients.map(c => c.navigate(destURL(c.url))));
  })());
});
self.addEventListener('fetch', e => {
  e.respondWith(Response.redirect(destURL(e.request.url), 302));
});
