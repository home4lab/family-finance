/* Cache ONLY the public local-first shell and immutable Next.js assets.
 * Never cache API, account, management, or non-root navigation responses.
 */
const CACHE='ff-local-v0.7.1';
const STATIC=['/manifest.webmanifest','/icon.svg','/icon-192.png','/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim()})()));
function asset(url){return url.origin===self.location.origin&&!url.search&&(url.pathname.startsWith('/_next/static/')||STATIC.includes(url.pathname))}
async function prepare(extra){
 const cache=await caches.open(CACHE);
 const root=await fetch('/',{cache:'reload',credentials:'same-origin',redirect:'error'});
 if(!root.ok||!root.headers.get('content-type')?.includes('text/html'))throw Error('Shell unavailable');
 const html=await root.clone().text();
 if(!html.includes('LOCAL EDITION'))throw Error('Unexpected shell');
 const urls=new Set([...STATIC,...extra,...Array.from(html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g),m=>m[1])]);
 await Promise.all([...urls].map(async raw=>{const url=new URL(raw,self.location.origin);if(!asset(url))return;const res=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'error'});if(!res.ok)throw Error('Asset unavailable');await cache.put(url,res)}));
 await cache.put('/',root);
}
self.addEventListener('message',e=>{if(e.data?.type!=='FF_PREPARE'||!e.source)return;e.waitUntil((async()=>{try{await prepare(Array.isArray(e.data.assets)?e.data.assets.slice(0,150):[]);e.source.postMessage({type:'FF_OFFLINE_READY'})}catch{e.source.postMessage({type:'FF_OFFLINE_FAILED'})}})())});
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin)return;
 if(req.mode==='navigate'&&u.pathname==='/'&&!u.search){e.respondWith((async()=>{try{return await fetch(req)}catch{return (await caches.open(CACHE)).match('/') .then(r=>r||new Response('Buka aplikasi saat online terlebih dahulu.',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}}))}})());return}
 if(asset(u)){e.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(req);if(hit)return hit;const res=await fetch(req);if(res.ok&&res.type==='basic'&&!res.redirected)await cache.put(req,res.clone());return res})())}
});