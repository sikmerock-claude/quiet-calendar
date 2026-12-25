const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('native',{notify:t=>ipcRenderer.send('notify',String(t)),moodle:u=>ipcRenderer.invoke('moodle',String(u)),
 chat:{join:c=>ipcRenderer.send('chat-join',String(c)),leave:()=>ipcRenderer.send('chat-leave'),send:(n,x)=>ipcRenderer.invoke('chat-send',String(n),String(x)),on:f=>{ipcRenderer.on('chat',(e,m)=>f(m))}}});
