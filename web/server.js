// Сервер «Тихого календаря»: синхронизация, веб-версия и напоминания на телефон.
// Дела и тексты напоминаний приходят уже зашифрованными, прочитать их здесь нельзя.
const V='__V__',REPO='https://raw.githubusercontent.com/sikmerock-claude/quiet-calendar/';
const FILES=__FILES__;
const J=(x,s=200)=>new Response(JSON.stringify(x),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const HEX=/^[0-9a-f]{64}$/,B64=/^[A-Za-z0-9+/=]{20,12000}$/,U64=/^[A-Za-z0-9_-]{16,200}$/;
const PUSH=/^(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const T=new TextEncoder,b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),url64=u=>b64(new Uint8Array(u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const join=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
let made;const mem={};
const init=db=>made??=db.batch([
 'CREATE TABLE IF NOT EXISTS docs(room TEXT NOT NULL,id TEXT NOT NULL,t INTEGER NOT NULL,seq INTEGER NOT NULL,box TEXT NOT NULL,PRIMARY KEY(room,seq),UNIQUE(room,id))',
 'CREATE TABLE IF NOT EXISTS rooms(room TEXT PRIMARY KEY,next INTEGER,plan TEXT NOT NULL,days TEXT NOT NULL)','CREATE INDEX IF NOT EXISTS rooms_n ON rooms(next)',
 'CREATE TABLE IF NOT EXISTS subs(endpoint TEXT PRIMARY KEY,room TEXT NOT NULL,p TEXT NOT NULL,a TEXT NOT NULL,t INTEGER NOT NULL)','CREATE INDEX IF NOT EXISTS subs_r ON subs(room)',
 'CREATE TABLE IF NOT EXISTS files(k TEXT PRIMARY KEY,body TEXT NOT NULL)'].map(q=>db.prepare(q))).catch(e=>{made=null;throw e});
async function file(n,db){const [type,hash,live]=FILES[n],k=hash;let u=mem[k];
 if(!u){const s=await db.prepare('SELECT body FROM files WHERE k=?').bind(k).first('body');if(s)u=un(s);
  else{const r=await fetch(REPO+V+'/web/'+n);if(!r.ok)throw Error('file '+n+' '+r.status);u=new Uint8Array(await r.arrayBuffer());
   const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',u))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==hash)throw Error('hash '+n);
   await db.prepare('INSERT OR REPLACE INTO files VALUES(?,?)').bind(k,b64(u)).run()}
  mem[k]=u}
 const h={'content-type':type,'x-content-type-options':'nosniff','referrer-policy':'no-referrer','cache-control':live?'no-cache':'public,max-age=31536000,immutable'};
 if(n==='index.html')h['content-security-policy']="default-src 'none';script-src 'unsafe-inline';style-src 'unsafe-inline';font-src 'self';img-src 'self';connect-src 'self';manifest-src 'self';worker-src 'self';base-uri 'none';form-action 'none';frame-ancestors 'none'";
 return new Response(u,{headers:h})}
// Шифрование уведомления для конкретного телефона (RFC 8291) и подпись сервера (RFC 8292).
export async function seal(p,a,data){const ua=un(p),auth=un(a),me=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveBits']),pub=new Uint8Array(await crypto.subtle.exportKey('raw',me.publicKey));
 const sec=await crypto.subtle.deriveBits({name:'ECDH',public:await crypto.subtle.importKey('raw',ua,{name:'ECDH',namedCurve:'P-256'},false,[])},me.privateKey,256),salt=crypto.getRandomValues(new Uint8Array(16));
 const hk=async(k,s,i,n)=>new Uint8Array(await crypto.subtle.deriveBits({name:'HKDF',hash:'SHA-256',salt:s,info:i},await crypto.subtle.importKey('raw',k,'HKDF',false,['deriveBits']),n*8));
 const ikm=await hk(sec,auth,join(T.encode('WebPush: info\0'),ua,pub),32),cek=await hk(ikm,salt,T.encode('Content-Encoding: aes128gcm\0'),16),iv=await hk(ikm,salt,T.encode('Content-Encoding: nonce\0'),12);
 const c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await crypto.subtle.importKey('raw',cek,'AES-GCM',false,['encrypt']),join(T.encode(data),new Uint8Array([2]))));
 return join(salt,new Uint8Array([0,0,16,0,65]),pub,c)}
async function sign(env,aud){const k=JSON.parse(env.VAPID),h=url64(T.encode('{"typ":"JWT","alg":"ES256"}'))+'.'+url64(T.encode(JSON.stringify({aud,exp:Math.floor(Date.now()/1000)+36000,sub:env.SITE})));
 const s=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},await crypto.subtle.importKey('jwk',{kty:k.kty,crv:k.crv,x:k.x,y:k.y,d:k.d},{name:'ECDSA',namedCurve:'P-256'},false,['sign']),T.encode(h));
 return `vapid t=${h}.${url64(s)},k=${pubkey(env)}`}
const pubkey=env=>{const k=JSON.parse(env.VAPID);return url64(join(new Uint8Array([4]),un(k.x),un(k.y)))};
async function push(env,s,data){const r=await fetch(s.endpoint,{method:'POST',headers:{'content-encoding':'aes128gcm','content-type':'application/octet-stream',ttl:'43200',urgency:'high',authorization:await sign(env,new URL(s.endpoint).origin)},body:await seal(s.p,s.a,data)});
 if(r.status===404||r.status===410)await env.DB.prepare('DELETE FROM subs WHERE endpoint=?').bind(s.endpoint).run();else if(!r.ok)console.error('push',r.status,(await r.text()).slice(0,200));return r.status}
export default{
 async fetch(q,env){const u=new URL(q.url),n=u.pathname==='/'?'index.html':u.pathname.slice(1);
  try{
   if(q.method==='GET'||q.method==='HEAD'){if(n==='key')return J({key:pubkey(env)});if(!Object.hasOwn(FILES,n))return J({error:'not_found'},404);await init(env.DB);return await file(n,env.DB)}
   if(q.method!=='POST'||!['sync','sub','widget'].includes(n))return J({error:'not_found'},404);
   if(+(q.headers.get('content-length')||0)>1500000)return J({error:'big'},413);
   let b;try{b=await q.json()}catch{return J({error:'bad'},400)}
   const room=b?.room;if(typeof room!=='string'||!HEX.test(room))return J({error:'bad'},400);
   const db=env.DB,now=Date.now();await init(db);
   if(n==='widget')return J({box:await db.prepare('SELECT days FROM rooms WHERE room=?').bind(room).first('days')||''});
   if(n==='sub'){const s=b.sub;let e;try{e=new URL(s.endpoint)}catch{return J({error:'bad'},400)}
    if(b.off){await db.prepare('DELETE FROM subs WHERE endpoint=? AND room=?').bind(s.endpoint,room).run();return J({ok:1})}
    if(e.protocol!=='https:'||!PUSH.test(e.hostname)||e.port||s.endpoint.length>1000||!U64.test(s.p)||!U64.test(s.a)||un(s.p).length!==65||un(s.a).length!==16)return J({error:'bad'},400);
    if(await db.prepare('SELECT COUNT(*) n FROM subs WHERE room=? AND endpoint<>?').bind(room,s.endpoint).first('n')>=8)return J({error:'full'},413);
    await db.prepare('INSERT OR REPLACE INTO subs VALUES(?,?,?,?,?)').bind(s.endpoint,room,s.p,s.a,now).run();
    if(typeof b.hi==='string'&&B64.test(b.hi))return J({ok:1,sent:await push(env,s,b.hi)});return J({ok:1})}
   const {since,items=[],plan,days}=b;
   if(!Number.isSafeInteger(since)||since<0||!Array.isArray(items)||items.length>100)return J({error:'bad'},400);
   for(const x of items)if(!x||!HEX.test(x.id)||!Number.isSafeInteger(x.t)||x.t<1||typeof x.box!=='string'||!B64.test(x.box))return J({error:'bad'},400);
   if(plan!==undefined&&(!Array.isArray(plan)||plan.length>80||plan.some(x=>!x||!Number.isSafeInteger(x.t)||typeof x.box!=='string'||x.box.length>2600||!B64.test(x.box))||typeof days!=='string'||days.length>12000||!B64.test(days)))return J({error:'bad'},400);
   if(items.length){
    const c=await db.prepare('SELECT COUNT(*) n FROM docs WHERE room=?').bind(room).first('n');if(c+items.length>5000)return J({error:'full'},413);
    const up=db.prepare('INSERT INTO docs(room,id,t,seq,box) VALUES(?1,?2,?3,(SELECT COALESCE(MAX(seq),0)+1 FROM docs WHERE room=?1),?4) ON CONFLICT(room,id) DO UPDATE SET t=excluded.t,seq=excluded.seq,box=excluded.box WHERE excluded.t>docs.t');
    await db.batch(items.map(x=>up.bind(room,x.id,Math.min(x.t,now+300000),x.box)))}
   if(plan){const was=await db.prepare('SELECT plan FROM rooms WHERE room=?').bind(room).first('plan'),p=[...(was?JSON.parse(was).filter(x=>x.t<=now&&x.t>now-36e5):[]),...plan.filter(x=>x.t>now&&x.t<now+90*864e5).map(x=>({t:x.t,box:x.box}))].sort((a,b)=>a.t-b.t);
    await db.prepare('INSERT OR REPLACE INTO rooms VALUES(?,?,?,?)').bind(room,p[0]?.t??null,JSON.stringify(p),days).run()}
   const {results}=await db.prepare('SELECT id,t,seq,box FROM docs WHERE room=? AND seq>? ORDER BY seq LIMIT 200').bind(room,since).all();
   return J({items:results,seq:results.length?results.at(-1).seq:since,more:results.length===200});
  }catch(e){console.error(e);return J({error:'server'},500)}},
 // Раз в минуту: отправить то, чему пришло время.
 async scheduled(c,env){const db=env.DB,now=Date.now();await init(db);
  // Берём всё до следующего запуска и ждём точного времени, чтобы напоминание пришло секунда в секунду.
  const end=now+60000,{results}=await db.prepare('SELECT DISTINCT next t FROM rooms WHERE next<=? ORDER BY next LIMIT 20').bind(end).all();let left=40;const seen=new Set;
  const times=results.map(x=>x.t);while(times.length){const at=times.shift();if(at>Date.now())await new Promise(r=>setTimeout(r,at-Date.now()));const cut=Date.now()+300;
   const {results:rs}=await db.prepare('SELECT room,plan FROM rooms WHERE next<=? ORDER BY next LIMIT 15').bind(cut).all();
   for(const x of rs){const p=JSON.parse(x.plan),due=p.filter(y=>y.t<=cut),rest=p.filter(y=>y.t>cut);
    const u=await db.prepare('UPDATE rooms SET plan=?,next=? WHERE room=? AND plan=?').bind(JSON.stringify(rest),rest[0]?.t??null,x.room,x.plan).run();if(!u.meta.changes)continue;
    if(rest[0]&&rest[0].t<=end&&!seen.has(rest[0].t)){seen.add(rest[0].t);times.push(rest[0].t);times.sort((a,b)=>a-b)}
    const {results:subs}=await db.prepare('SELECT endpoint,p,a FROM subs WHERE room=?').bind(x.room).all();
    await Promise.all(subs.flatMap(s=>due.filter(y=>Date.now()-y.t<36e5).slice(-4).map(async y=>{if(left--<=0)return;
     for(let k=0;k<3;k++){let c;try{c=await push(env,s,y.box)}catch(e){c=String(e)}console.log('push',c,'late',Date.now()-y.t);if(c<500&&c!==429)return;await new Promise(r=>setTimeout(r,1500*(k+1)))}})))}}}
};
