self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
// Online-first: no private data or authenticated response is cached.
self.addEventListener("fetch",e=>{if(e.request.mode==="navigate")e.respondWith(fetch(e.request).catch(()=>new Response('<!doctype html><html lang="it"><meta name="viewport" content="width=device-width, initial-scale=1"><title>InTurno offline</title><body style="font:18px system-ui;padding:24px;color:#24463e"><h1>Connessione non disponibile</h1><p>Ricollegati a Internet per registrare la timbratura.</p><button onclick="location.reload()">Riprova</button></body></html>',{headers:{"Content-Type":"text/html; charset=utf-8"}})));});
