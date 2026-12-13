const prefix = 'ms31-goalie-statistik:';
const cacheName = prefix + '1.1';
const assets = ['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const offlinePaths = new Set(assets.map(path => new URL(path,self.registration.scope).pathname));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName)
    .then(cache => cache.addAll(assets.map(path => new Request(path,{cache:'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  if (!offlinePaths.has(new URL(request.url).pathname)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    const key = request.mode === 'navigate' ? './' : request;
    return (await cache.match(key,{ignoreSearch:true})) || fetch(request);
  }));
});
