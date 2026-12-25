const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('native',{notify:t=>ipcRenderer.send('notify',String(t)),update:()=>ipcRenderer.send('update'),sync:j=>ipcRenderer.invoke('sync',String(j)),moodle:u=>ipcRenderer.invoke('moodle',String(u))});
