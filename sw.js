// ОРАКУЛ · сервис-воркер: оболочка приложения живёт офлайн,
// данные биржи всегда идут через сеть
var SHELL = ["./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", function(e){
    e.waitUntil(caches.open("oracle22-shell").then(function(c){ return c.addAll(SHELL); }));
    self.skipWaiting();
});
self.addEventListener("activate", function(e){
    e.waitUntil(caches.keys().then(function(keys){
        return Promise.all(keys.filter(function(k){ return k !== "oracle22-shell"; })
            .map(function(k){ return caches.delete(k); }));
    }));
    self.clients.claim();
});
self.addEventListener("fetch", function(e){
    var url = e.request.url;
    // биржевые запросы и посредники — всегда сеть, без кэша
    if(url.indexOf("iss.moex.com") >= 0 || url.indexOf("allorigins") >= 0 ||
       url.indexOf("corsproxy") >= 0 || url.indexOf("codetabs") >= 0) return;
    if(e.request.method !== "GET") return;
    e.respondWith(
        caches.match(e.request).then(function(hit){
            return hit || fetch(e.request).then(function(resp){
                if(resp && resp.ok && url.indexOf(self.location.origin) === 0){
                    var copy = resp.clone();
                    caches.open("oracle22-shell").then(function(c){ c.put(e.request, copy); });
                }
                return resp;
            }).catch(function(){
                if(url.indexOf(self.location.origin) === 0) return caches.match("./index.html");
            });
        })
    );
});
