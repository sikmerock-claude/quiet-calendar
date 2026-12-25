const C='cal-54f57ff22d',A=['/','/inter-latin-wght-normal.woff2','/inter-cyrillic-wght-normal.woff2','/icon-192.png','/manifest.webmanifest'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(A)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='key').map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname==='/key')return;
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put('/',c))}return r}).catch(()=>caches.match('/')));
 else e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
const soon=(p,ms)=>Promise.race([p,new Promise(a=>setTimeout(()=>a(null),ms))]);
const raw=async()=>{const r=await caches.match('/k');return r?crypto.subtle.importKey('raw',await r.arrayBuffer(),'AES-GCM',false,['decrypt']):null};
const idb=()=>new Promise(a=>{const o=indexedDB.open('cal',1);o.onupgradeneeded=()=>o.result.createObjectStore('k');o.onerror=()=>a(null);o.onsuccess=()=>{const g=o.result.transaction('k').objectStore('k').get('key');g.onsuccess=()=>{o.result.close();a(g.result)};g.onerror=()=>a(null)}});
addEventListener('push',e=>e.waitUntil((async()=>{let m={s:'Напоминание',b:'Открой календарь, пора'};try{const k=await soon(raw().catch(()=>null),2000)||await soon(idb(),2000),u=Uint8Array.from(atob(e.data.text()),c=>c.charCodeAt(0));m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))))}catch{}
 try{const c=await caches.open('key'),o=await c.match('/n'),n=(o?+await o.text()||0:0)+1;await c.put('/n',new Response(String(n)));await navigator.setAppBadge?.(n)}catch{}
 await registration.showNotification(m.s,{body:m.b,icon:'/icon-192.png',badge:'/icon-192.png'})})()));
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l[0]?l[0].focus():clients.openWindow('/')))});
