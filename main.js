const {app,BrowserWindow,Tray,Menu,Notification,ipcMain,nativeImage,shell,net}=require('electron'),path=require('path'),ui=require('./ui');
let win,tray,quit=false;
if(!app.requestSingleInstanceLock())app.quit();else{
 app.setAppUserModelId('ua.fofa.quietcalendar');
 try{const l=path.join(app.getPath('appData'),'Microsoft/Windows/Start Menu/Programs/Тихий календарь.lnk');if(process.platform==='win32'&&require('fs').existsSync(l))shell.writeShortcutLink(l,'update',{target:process.execPath,appUserModelId:'ua.fofa.quietcalendar'})}catch{}
 ipcMain.handle('moodle',async(e,u)=>{const x=new URL(String(u));if(!/^https?:$/.test(x.protocol)||!x.pathname.endsWith('/calendar/export_execute.php'))throw Error('url');
  const r=await net.fetch(x.href,{signal:AbortSignal.timeout(20000),credentials:'omit'});if(!r.ok)throw Error('http');const t=await r.text();if(t.length>5e6)throw Error('size');return t});
 ipcMain.handle('sync',async(e,j)=>{if(j.length>1500000)throw Error('size');const r=await net.fetch('https://sync.tihiy-calendar.workers.dev/sync',{method:'POST',headers:{'content-type':'application/json'},body:j,signal:AbortSignal.timeout(20000),credentials:'omit'});return r.text()});
 const show=()=>{win.show();win.focus()};
 app.on('second-instance',()=>win&&show());app.on('before-quit',()=>{quit=true});
 app.whenReady().then(()=>{
  const icon=path.join(__dirname,'icon.png');
  win=new BrowserWindow({width:1100,height:760,minWidth:380,minHeight:560,backgroundColor:'#0b0b0b',icon,autoHideMenuBar:true,show:!process.argv.includes('--hidden'),
   webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,backgroundThrottling:false}});
  win.setMenu(null);
  // Новый экран ставится, когда окно не на виду и в полях ничего не набрано. Если он не запустился, возвращается прошлый.
  let shown=0,fresh=false,timer;const js=s=>win.webContents.executeJavaScript(s).catch(()=>null),open=()=>{shown=ui.ready();return win.loadFile(ui.page()).catch(()=>{})};
  win.webContents.on('did-finish-load',async()=>{const v=shown;if(await js("document.getElementById('save')?.disabled===false&&typeof phoneBg==='function'")!==true&&v&&v===shown){ui.bad(v);return open()}if(fresh){fresh=false;js('window.appNew&&appNew()')}});
  const swap=async()=>{if(win.isFocused()&&win.isVisible()||ui.ready()<=shown)return;if(await js("![...document.querySelectorAll('input:not([type=date]):not([type=time]):not([type=number]):not([type=password]),textarea')].some(e=>e.value.trim())")===true)open()};
  const look=async()=>{try{if(await ui.check()){fresh=true;if(!win.webContents.isLoading()){fresh=false;js('window.appNew&&appNew()')}}}catch(e){console.warn('ui',e.message)}swap()};
  open();setTimeout(look,process.env.QC_SITE?500:4000);setInterval(look,36e5);
  win.on('hide',swap);win.on('minimize',swap);win.on('blur',()=>{clearTimeout(timer);timer=setTimeout(swap,process.env.QC_SITE?300:30000)});
  ipcMain.on('update',e=>{if(e.sender===win.webContents)shell.openExternal('https://github.com/sikmerock-claude/quiet-calendar/releases/latest/download/Quiet-Calendar-Windows.exe')});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));win.webContents.on('will-navigate',e=>e.preventDefault());
  win.webContents.session.setPermissionRequestHandler((w,p,cb)=>cb(p==='clipboard-sanitized-write'));
  win.on('close',e=>{if(!quit){e.preventDefault();win.hide()}});
  tray=new Tray(nativeImage.createFromPath(icon).resize({width:16,height:16}));tray.setToolTip('Тихий календарь');tray.on('click',show);
  const menu=()=>tray.setContextMenu(Menu.buildFromTemplate([{label:'Открыть',click:show},
   {label:'Запускать вместе с Windows',type:'checkbox',checked:app.getLoginItemSettings({args:['--hidden']}).openAtLogin,click:i=>{app.setLoginItemSettings({openAtLogin:i.checked,args:['--hidden']});menu()}},
   {type:'separator'},{label:'Выйти',click:()=>app.quit()}]));menu();
  ipcMain.on('notify',(e,body)=>{if(e.sender!==win.webContents)return;
   if(Notification.isSupported()){const n=new Notification({title:'Тихий календарь',body:String(body).slice(0,300),icon});n.on('click',show);n.show()}
   if(!win.isFocused()){win.showInactive();win.flashFrame(true)}});
 });
}
