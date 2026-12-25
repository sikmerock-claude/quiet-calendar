// Test chat for a group. Messages travel through a public MQTT test server,
// so they are encrypted here with a key made from the group code.
const crypto=require('crypto'),mqtt=require('mqtt');
module.exports=(ipcMain,win,app)=>{
 const HOST=!app.isPackaged&&process.env.QC_BROKER||'mqtts://broker.emqx.io:8883';
 let c=null,key=null,topic='';
 const tell=m=>{const w=win();if(w&&!w.isDestroyed())w.webContents.send('chat',m)};
 const mine=e=>win()&&e.sender===win().webContents;
 const leave=()=>{if(c){c.removeAllListeners();c.on('error',()=>{});c.end(true)}c=key=null;topic=''};
 const seal=o=>{const iv=crypto.randomBytes(12),x=crypto.createCipheriv('aes-256-gcm',key,iv),d=Buffer.concat([x.update(JSON.stringify(o)),x.final()]);return Buffer.concat([iv,x.getAuthTag(),d])};
 const open=b=>{const x=crypto.createDecipheriv('aes-256-gcm',key,b.subarray(0,12));x.setAuthTag(b.subarray(12,28));return JSON.parse(Buffer.concat([x.update(b.subarray(28)),x.final()]))};
 ipcMain.on('chat-join',(e,code)=>{if(!mine(e)||!/^[A-Z0-9]{12,40}$/.test(code))return;leave();
  const k=crypto.scryptSync(code,'quiet-calendar-chat-1',64);key=k.subarray(0,32);topic='quiet-calendar/'+k.subarray(32).toString('hex');
  c=mqtt.connect(HOST,{clientId:'qc-'+crypto.randomBytes(10).toString('hex'),clean:true,reconnectPeriod:5000,connectTimeout:15000});
  c.on('connect',()=>c.subscribe(topic,{qos:1},er=>tell({s:!er})));c.on('close',()=>tell({s:false}));c.on('error',()=>{});
  c.on('message',(t,b)=>{if(t!==topic||b.length>8192)return;try{const m=open(b);if(typeof m.i==='string'&&typeof m.n==='string'&&typeof m.x==='string'&&Number.isFinite(m.t))tell({i:m.i.slice(0,40),n:m.n.slice(0,40),x:m.x.slice(0,1000),t:Math.min(m.t,Date.now()),my:false})}catch{}})});
 ipcMain.on('chat-leave',e=>mine(e)&&leave());
 ipcMain.handle('chat-send',(e,n,x)=>{if(!mine(e)||!c?.connected)return false;const m={i:crypto.randomUUID(),n:n.slice(0,40),x:x.slice(0,1000),t:Date.now()};
  return new Promise(ok=>{const T=setTimeout(()=>ok(false),10000);c.publish(topic,seal(m),{qos:1},er=>{clearTimeout(T);if(!er)tell({...m,my:true});ok(!er)})})});
};
