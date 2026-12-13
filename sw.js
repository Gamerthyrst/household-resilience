// Offline service worker.
// VERSION is kept in step with APP_VERSION in index.html by tools/bump-version.mjs
// (run it, or let the .githooks/pre-commit hook run it). Do not edit it by hand.
//
// Strategy:
//  - The page itself (navigations, index.html): network first, so opening the app while
//    online always gets the latest version. If the network is slow (over 3 s) or down,
//    the cached copy is used and the cache is refreshed when the network answers.
//  - Icons and manifest: cache first, refreshed in the background.
//  - A new worker activates at once (skipWaiting + clients.claim); the page reloads itself.
const VERSION='hr-v1.6.0';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-512-maskable.png'];
const PAGE_TIMEOUT=3000;
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hr-')&&k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{
 if(e.data==='version'&&e.source)e.source.postMessage({version:VERSION});
 if(e.data==='skipWaiting')self.skipWaiting();
});
const isPage=(req,url)=>req.mode==='navigate'||/\/(index\.html)?$/.test(url.pathname);
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const url=new URL(req.url);if(url.origin!==location.origin)return;
 if(isPage(req,url)){e.respondWith(pageFirst(e));return}
 e.respondWith(caches.open(VERSION).then(async c=>{
  const hit=await c.match(req,{ignoreSearch:true});
  const net=fetch(req).then(r=>{if(r&&r.ok)c.put(req,r.clone());return r}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}
  return (await net)||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}});
 }));
});
async function pageFirst(e){
 const c=await caches.open(VERSION);
 // 'no-cache' revalidates with the server, so the browser's HTTP cache cannot serve an old page.
 const net=fetch(new Request('./index.html',{cache:'no-cache',credentials:'same-origin'})).then(r=>{if(r&&r.ok){c.put('./index.html',r.clone());return r}return null}).catch(()=>null);
 e.waitUntil(net);
 // Known offline (airplane mode): use the cache at once instead of waiting for the timeout.
 const timeout=new Promise(res=>setTimeout(()=>res(null),self.navigator&&self.navigator.onLine===false?0:PAGE_TIMEOUT));
 const fresh=await Promise.race([net,timeout]);
 if(fresh)return fresh;
 const hit=await c.match('./index.html')||await c.match('./');
 if(hit)return hit;
 return (await net)||new Response('Offline and not cached yet. Open the app once while online.',{status:503,headers:{'Content-Type':'text/plain'}});
}
