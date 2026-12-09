var DOOR_PAGE_CACHE='ll-door-page-v1';

self.addEventListener('install', function(){
  self.skipWaiting();
});

self.addEventListener('activate', function(event){
  event.waitUntil(self.clients.claim());
});

function freshDoorPage(req){
  return fetch(req, {cache:'no-store'}).then(function(res){
    if(res && res.ok){
      var copy=res.clone();
      caches.open(DOOR_PAGE_CACHE).then(function(cache){
        cache.put(req, copy).catch(function(){});
      }).catch(function(){});
    }
    return res;
  }).catch(function(){
    return caches.match(req).then(function(cached){
      if(cached) return cached;
      return fetch(req);
    });
  });
}

self.addEventListener('fetch', function(event){
  if(event.request.mode!=='navigate') return;
  event.respondWith(freshDoorPage(event.request));
});
