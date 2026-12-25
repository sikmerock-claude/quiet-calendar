// Тихий календарь: виджет для Scriptable. В тексте ниже ключ от твоих дел, никому его не отправляй.
const ROOM='__ROOM__',KEY='__KEY__',CODE='__CODE__',URL0='__URL__';
// Нажатие на виджет открывает календарь на весь экран
if(!config.runsInWidget){const w=new WebView();await w.loadURL(URL0+'/#k='+CODE);await w.present(true)}
else{
const HUE=['8fd3ff b9c2ff e3d0ff','a9c8ff e0c3f5 ffb8cf','b8e8d0 d6efb0 ffe3a8','ffc9dc ffd9b8 fff0b0','c4f0a8 a8ead0 a8dcff','ffe08a ffc08f ff9fb0','ffd27a ff9f8a ff93bd','ffb87a ff9a8f f3a0d0','ffd890 f5b088 d9a0a8','ffb070 ff8f78 d98fc0','c9b8a8 b8b8d0 9fc4e0','8fd3ff b9c2ff ffc4dc'].map(x=>x.split(' '));
// AES в режиме счётчика: этого хватает, чтобы прочитать запись AES-GCM
const sb=[],x2=a=>(a<<1^(a>>7)*27)&255;{let p=1,q=1;do{p=p^x2(p);q^=q<<1;q^=q<<2;q^=q<<4;q&=255;if(q&128)q^=9;const r=n=>(q<<n|q>>8-n)&255;sb[p]=q^r(1)^r(2)^r(3)^r(4)^99}while(p!==1);sb[0]=99}
const ex=k=>{const w=[];for(let i=0;i<8;i++)w[i]=k.slice(i*4,i*4+4);for(let i=8,c=1;i<60;i++){let t=w[i-1].slice();if(i%8===0){t=[sb[t[1]]^c,sb[t[2]],sb[t[3]],sb[t[0]]];c=x2(c)}else if(i%8===4)t=t.map(v=>sb[v]);w[i]=w[i-8].map((v,j)=>v^t[j])}return w.flat()};
const enc=(b,w)=>{let s=b.map((v,i)=>v^w[i]);for(let r=1;r<15;r++){const t=[];for(let i=0;i<16;i++)t[i]=sb[s[(i+4*(i%4))%16]];if(r<14)for(let c=0;c<16;c+=4){const a=t.slice(c,c+4),e=a[0]^a[1]^a[2]^a[3];for(let i=0;i<4;i++)t[c+i]=a[i]^e^x2(a[i]^a[(i+1)%4])}s=t.map((v,i)=>v^w[r*16+i])}return s};
const bytes=s=>Array.from(Data.fromBase64String(s).getBytes(),v=>v&255);
const open=(box,key)=>{const u=bytes(box),w=ex(bytes(key)),iv=u.slice(0,12),c=u.slice(12,-16);let o='';for(let i=0,n=2;i<c.length;i+=16,n++){const k=enc([...iv,n>>>24,n>>>16&255,n>>>8&255,n&255],w);for(let j=0;j<16&&i+j<c.length;j++)o+=String.fromCharCode(c[i+j]^k[j])}return JSON.parse(decodeURIComponent(escape(o)))};
const fm=FileManager.local(),path=fm.joinPath(fm.documentsDirectory(),'quiet-calendar.txt');let box='',days=[];
try{const r=new Request(URL0+'/widget');r.method='POST';r.headers={'content-type':'application/json'};r.body=JSON.stringify({room:ROOM});r.timeoutInterval=8;box=(await r.loadJSON()).box||'';if(box)fm.writeString(path,box)}catch(e){}
try{if(!box&&fm.fileExists(path))box=fm.readString(path);if(box)days=open(box,KEY)}catch(e){}
const now=new Date(),P=n=>String(n).padStart(2,'0'),dk=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate()),k=dk(now),hm=P(now.getHours())+':'+P(now.getMinutes()),H=HUE[now.getMonth()],C=(h,a=1)=>new Color('#'+h,a),fam=config.widgetFamily||'medium';
const at=days.findIndex(d=>d.k===k),today=at<0?null:days[at],left=today?today.r.filter(x=>!(x.e||x.t)||(x.e||x.t)>=hm):[],more=today?Math.max(0,today.m-today.r.length):0;
const nx=days.find(d=>d.k>k&&d.r.length),tom=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
const cap=s=>s[0].toUpperCase()+s.slice(1),soon=nx?(nx.k===dk(tom)?'Завтра':cap(nx.h))+(nx.r[0].t?' в '+nx.r[0].t:'')+': '+nx.r[0].s:'';
const w=new ListWidget();const lock=fam.startsWith('accessory');
const txt=(s,t,f,c,n=1)=>{const x=s.addText(t);x.font=f;x.textColor=c;x.lineLimit=n;return x};
if(lock){const f=left[0];w.addAccessoryWidgetBackground=true;if(fam==='accessoryCircular'){w.addSpacer();const a=txt(w,String(left.length+more),Font.boldSystemFont(20),Color.white());a.centerAlignText();w.addSpacer()}else if(fam==='accessoryInline')txt(w,f?(f.t?f.t+' ':'')+f.s:'Свободный день',Font.systemFont(13),Color.white());else{txt(w,f?(f.t||'Сегодня'):'Сегодня',Font.semiboldSystemFont(13),Color.white());txt(w,f?f.s:'Свободный день',Font.systemFont(13),Color.white(),2)}}
else{
// Фон: чёрный с мягким светом цветов месяца, как в календаре
const S={small:[320,320],medium:[680,320],large:[680,710],extraLarge:[1420,710]}[fam]||[680,320],d=new DrawContext();d.size=new Size(S[0],S[1]);d.opaque=true;d.respectScreenScale=false;d.setFillColor(C('0b0b0b'));d.fillRect(new Rect(0,0,S[0],S[1]));
const glow=(x,y,r,c,a)=>{for(let i=40;i>0;i--){const q=r*i/40;d.setFillColor(C(c,a/40*(1.9-1.8*i/40)));d.fillEllipse(new Rect(x-q,y-q,q*2,q*2))}};glow(S[0]*.04,-S[1]*.05,S[0]*.62,H[0],.62);glow(S[0]*1.02,S[1]*1.05,S[0]*.55,H[2],.6);glow(S[0]*.85,-S[1]*.15,S[0]*.32,H[1],.3);
let z=now.getDate()*7919+now.getMonth()*104729;const rnd=()=>(z=(z*16807+11)%2147483647)/2147483647;const cold=now.getMonth()===11||now.getMonth()<2;for(let i=0;i<(fam==='small'?12:26);i++){const q=1.5+rnd()*3;d.setFillColor(C(cold?'ffffff':H[i%3],.12+rnd()*.3));d.fillEllipse(new Rect(rnd()*S[0],rnd()*S[1],q,q))}
w.backgroundImage=d.getImage();w.setPadding(15,16,14,16);
const small=fam==='small',big=fam==='large'||fam==='extraLarge';
const wd=['Воскресенье','Понедельник','Вторник','Среда','Четверг','Пятница','Суббота'][now.getDay()],mo=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'][now.getMonth()];
const grad=(b,r)=>{b.cornerRadius=r;const g=new LinearGradient();g.colors=H.map(c=>C(c));g.locations=[0,.55,1];g.startPoint=new Point(0,0);g.endPoint=new Point(1,1);b.backgroundGradient=g};
// Мини-месяц: сегодня залито градиентом, дни с делами с точкой
const month=(to,cw,ch,fs)=>{const m=to.addStack();m.layoutVertically();const f=new Date(now.getFullYear(),now.getMonth(),1),off=(f.getDay()+6)%7,n=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),busy=new Set(days.filter(x=>x.r.length).map(x=>x.k));
 const cell=(r,t,c,on,dot)=>{const b=r.addStack();b.size=new Size(cw,ch);b.centerAlignContent();const u=b.addStack();const q=Math.min(cw,ch);u.size=new Size(on?q:cw,q);u.centerAlignContent();if(on)grad(u,q*.3);const x=txt(u,t,on?Font.boldSystemFont(fs):dot?Font.semiboldSystemFont(fs):Font.systemFont(fs),c);x.minimumScaleFactor=.6};
 const top=m.addStack();['п','в','с','ч','п','с','в'].forEach(x=>cell(top,x,C('7d7d7d')));
 for(let i=0;i<Math.ceil((off+n)/7);i++){const r=m.addStack();for(let j=0;j<7;j++){const v=i*7+j-off+1,ok=v>0&&v<=n,on=v===now.getDate(),dt=new Date(now.getFullYear(),now.getMonth(),v),dot=ok&&busy.has(dk(dt));cell(r,ok?String(v):' ',on?C('0b0b0b'):dot?C(H[1]):C(v<now.getDate()?'6f6f6f':'d6d6d6'),ok&&on,dot)}}};
const N=small?3:big?6:3,COL=['f4f4f4',H[1],H[2]];
const list=s=>{if(!left.length)txt(s,!days.length?'Открой календарь, и дела появятся тут':today&&today.r.length?'На сегодня всё':'Свободный день',Font.mediumSystemFont(small?14:16),C('d8d8d8'),2);
 left.slice(0,N).forEach((x,i)=>{if(i)s.addSpacer(big?6:5);const r=s.addStack();r.centerAlignContent();const live=x.e&&x.t<=hm&&x.e>=hm,bar=r.addStack();bar.size=new Size(3,17);bar.cornerRadius=1.5;if(live)grad(bar,1.5);else bar.backgroundColor=C(x.c===2?H[2]:x.c===1?H[1]:'6a6a6a');r.addSpacer(7);
  const tt=r.addStack();tt.size=new Size(37,16);tt.centerAlignContent();txt(tt,x.t||'—',Font.mediumSystemFont(12),C(live?H[0]:'a8a8a8')).minimumScaleFactor=.8;tt.addSpacer();r.addSpacer(4);txt(r,x.s,Font.systemFont(14),C(COL[x.c]||'f4f4f4'));r.addSpacer()})};
const rest=left.length+more-Math.min(N,left.length),foot=rest>0?'И ещё '+rest:soon;
if(small||big){const h=w.addStack();h.centerAlignContent();const l=h.addStack();l.layoutVertically();txt(l,wd,Font.semiboldSystemFont(small?15:22),Color.white());txt(l,now.getDate()+' '+mo+(big&&left.length?', дел: '+(left.length+more):''),Font.systemFont(small?12:14),C('a6a6a6'));
 h.addSpacer();const q=small?34:46,b=h.addStack();b.size=new Size(q,q);b.centerAlignContent();grad(b,q*.3);txt(b,String(now.getDate()),Font.boldSystemFont(small?17:23),C('0b0b0b'));w.addSpacer(small?9:12);list(w);w.addSpacer();
 if(big){const m=w.addStack();m.addSpacer();month(m,fam==='large'?42:60,21,13);m.addSpacer();w.addSpacer(6)}if(foot&&(big||left.length<3))txt(w,foot,Font.systemFont(12),C('a0a0a0'))}
else{const h=w.addStack(),l=h.addStack();l.layoutVertically();l.size=new Size(fam==='medium'?168:0,0);txt(l,wd,Font.semiboldSystemFont(18),Color.white());txt(l,now.getDate()+' '+mo,Font.systemFont(12),C('a6a6a6'));l.addSpacer(8);list(l);l.addSpacer();if(foot)txt(l,foot,Font.systemFont(11),C('a0a0a0'));h.addSpacer();month(h,18.5,17.5,11)}}
const next=new Date(now.getTime()+9e5),mid=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,10);w.refreshAfterDate=next<mid?next:mid;
Script.setWidget(w)}
Script.complete();
