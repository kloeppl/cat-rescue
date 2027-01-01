/* Cat Rescue offline: immer zuerst die neueste Fassung aus dem Netz, ohne Internet die zuletzt geladene.
   Nur die eigenen Dateien, Rangliste und Duell laufen daran vorbei. */
const LAGER="cat-rescue-1",DATEIEN=["./","manifest.webmanifest","symbol-180.png","symbol-192.png","symbol-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(LAGER).then(c=>c.addAll(DATEIEN)));self.skipWaiting()});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("cat-rescue-")&&x!==LAGER).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url),basis=new URL("./",self.location);
  if(r.method!=="GET"||!u.href.startsWith(basis.href)||/\.(apk|json)$/.test(u.pathname))return;
  const seite=r.mode==="navigate",schluessel=seite?"./":r;
  e.respondWith((async()=>{
    const c=await caches.open(LAGER),alt=await c.match(schluessel,{ignoreSearch:true});
    if(!seite&&alt)return alt;
    let fertig;e.waitUntil(new Promise(f=>fertig=f));
    const netz=fetch(seite?new Request("./",{cache:"no-cache"}):r).then(a=>{if(a.ok)c.put(schluessel,a.clone()).then(fertig,fertig);else fertig();return a},x=>{fertig();throw x});
    if(!alt)return netz;
    netz.catch(()=>{});
    /* Bei schlechtem Netz nicht lange warten: nach 4 Sekunden kommt die gespeicherte Fassung, die neue liegt dann beim nächsten Mal bereit */
    return Promise.race([netz.then(a=>a.ok?a:alt),new Promise(f=>setTimeout(()=>f(alt),4000))]).catch(()=>alt);
  })());
});
