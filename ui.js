// Экран календаря обновляется с сервера сам. Принимается только файл, подписанный ключом автора.
const {app,net}=require('electron'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const SITE=process.env.QC_SITE||'https://app.tihiy-calendar.workers.dev/',KEY=crypto.createPublicKey({key:Buffer.from('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqlTy7DC2N7dZs7/Db/4QmcJ0OBgD6hX4DDzbH9EeWs9MfD1NKOp4izVQ7dUlQiiGj1djxTzEctZl71MDVvK6kosOzSmQA/wM8bcLurd1XHoX0hbOkmnATYplqPSXzR72PJDQg6z+n5EskQ52D+4FIAbhQp0T3UU+HR3L1KoQE3rHUO/tv0ZrcCtDpi1LvAm3twI/pAuAyHr4TtbpTfb9Y0TAlns2eFDHjS8dWOPtupbhvqRA/SNcsh1RlHUmdF7WKH6vL1kfN+v5x85hT6xCIZwR6kCO3NtNwLR5vFXLeNxZe3HM5q1rfir9GiHAUU2gsNqtmRjBOFUJBw6tmhfbFwIDAQAB','base64'),format:'der',type:'spki'});
const FONTS=['inter-latin-wght-normal.woff2','inter-cyrillic-wght-normal.woff2'],dir=()=>path.join(app.getPath('userData'),'ui'),num=v=>v.split('.').reduce((a,x)=>a*100+ +x,0);
const read=()=>{try{return JSON.parse(fs.readFileSync(path.join(dir(),'state.json'),'utf8'))}catch{return{}}},write=(f,b)=>{const t=f+'.tmp';fs.writeFileSync(t,b);fs.renameSync(t,f)},save=s=>write(path.join(dir(),'state.json'),JSON.stringify(s));
const built=()=>{try{return +fs.readFileSync(path.join(__dirname,'ui.txt'),'utf8')||Infinity}catch{return Infinity}};
const ready=()=>{const{v,bad}=read();return v>built()&&v!==bad&&fs.existsSync(path.join(dir(),v+'.html'))?v:0};
const page=()=>{const v=ready();return v?path.join(dir(),v+'.html'):path.join(__dirname,'index.html')};
const bad=v=>{try{save({bad:v})}catch{}};
// Возвращает true, если вышла новая версия самой программы
async function check(){const get=async n=>{const r=await net.fetch(SITE+n,{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('http '+r.status);return Buffer.from(await r.arrayBuffer())};
 const j=JSON.parse(await get('windows.json')),mine=num(app.getVersion()),s=read();
 if(num(j.min)<=mine&&Number.isSafeInteger(j.v)&&j.v>Math.max(built(),ready())&&j.v!==s.bad){const b=await get('windows.html?v='+j.v);if(b.length>3e6||!crypto.verify('sha256',Buffer.concat([Buffer.from(j.v+'\n'),b]),KEY,Buffer.from(j.sig,'base64')))throw Error('sig');
  fs.mkdirSync(dir(),{recursive:true});for(const f of FONTS)if(!fs.existsSync(path.join(dir(),f)))write(path.join(dir(),f),fs.readFileSync(path.join(__dirname,f)));
  write(path.join(dir(),j.v+'.html'),b);save({...s,v:j.v});for(const f of fs.readdirSync(dir()))if(f.endsWith('.html')&&f!==j.v+'.html')fs.unlinkSync(path.join(dir(),f))}
 return num(j.app)>mine}
module.exports={ready,page,bad,check};
