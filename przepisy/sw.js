/* Service worker strony „Co gotujemy”: po pierwszym otwarciu strona działa offline.
   Cache zawiera tylko zaszyfrowaną stronę i czcionki Google (żadnych danych). */
var CACHE = 'przepisy-v1';
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.add('./'); }).catch(function(){}));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k!==CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url = new URL(req.url);
  var fonts = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(url.hostname);
  var same = url.origin === self.location.origin && url.pathname.indexOf(new URL('./', self.location).pathname) === 0;
  if(!fonts && !same) return;
  e.respondWith(caches.open(CACHE).then(function(c){
    var key = same && req.mode === 'navigate' ? new Request('./') : req;
    return fetch(req).then(function(r){ if(r && (r.ok || r.type==='opaque')) c.put(key, r.clone()); return r; })
      .catch(function(){ return c.match(key, {ignoreSearch:true}).then(function(m){ return m || Response.error(); }); });
  }));
});
