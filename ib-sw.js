/* 紫域 PWA. The home document contains the complete pet and arcade bundle.
   Cache one complete copy for both the start URL and index.html. */
const BASE = new URL(self.registration.scope);
const HOME = new URL('index.html', BASE).href;
const PREFIX = 'violet-pwa-' + BASE.pathname + ':';
const CACHE = PREFIX + 'arcade-2';
const assets = ['manifest.webmanifest','icon-192.png','icon-512.png',
  'apps/catalog.js','apps/catalog.json','apps/ib-app-cinema.js','apps/violet-life.js'];
const urls = new Set(assets.map(file => new URL(file, BASE).href));

async function fetchHome() {
  const response = await fetch(HOME, {cache:'no-cache'});
  if (!response.ok) throw Error('Home not available');
  const html = await response.clone().text();
  if (!html.includes('<script id="violet-life-bundle">') || !html.includes('id="gaming-desk"') || !html.trimEnd().endsWith('</html>'))
    throw Error('Incomplete app download');
  return response;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const response = await fetchHome();
    await cache.put(HOME, response);
    await Promise.allSettled([...urls].slice(0,3).map(url => cache.add(new Request(url,{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Do not remove the user's data or other sites' caches on the same host.
    const names = await caches.keys();
    await Promise.all(names.filter(k=>k.startsWith(PREFIX) && k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
function offlinePage(){
  return new Response('<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>紫域</title><body style="padding:12vh 10vw;background:#eee8fc;color:#432464;font:16px/1.7 system-ui">还没有完整的离线副本，请联网后重试。<p><button onclick="location.reload()">重新打开</button></p></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}});
}
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET' || req.headers.has('range'))return;
  const url=new URL(req.url);
  if(url.origin!==BASE.origin)return;
  url.search='';url.hash='';
  const home=url.href===BASE.href || url.href===HOME;
  if(!home && !urls.has(url.href))return;
  const key=home?HOME:req.url;
  const cache=caches.open(CACHE);
  const saved=cache.then(c=>c.match(key)).catch(()=>null);
  const network=home?fetchHome():fetch(req);
  // Keep the worker alive until the entire write has completed, even after a fast offline return.
  event.waitUntil(network.then(r=>{
    if(!r.ok)return;
    const copy=r.clone();
    return cache.then(c=>c.put(key,copy));
  }).catch(()=>{}));
  const response=network.then(async r=>r.ok?r:(await saved)||r)
    .catch(async()=> (await saved) || (home?offlinePage():Response.error()));
  event.respondWith(saved.then(hit=>{
    if(!hit)return response;
    return Promise.race([response,new Promise(resolve=>setTimeout(()=>resolve(hit),home?1800:3000))]);
  }));
});
