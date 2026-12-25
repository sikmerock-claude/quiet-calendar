const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('native',{notify:t=>ipcRenderer.send('notify',String(t)),moodle:u=>ipcRenderer.invoke('moodle',String(u))});
