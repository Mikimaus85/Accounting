/* Zeigt nach dem Speichern an, wo die Datei liegt. Die App-Seite bekommt keinen Zugriff auf den Rechner. */
const {ipcRenderer,contextBridge}=require('electron');
/* einzige Brücke zur App: automatische Sicherung ablegen */
contextBridge.exposeInMainWorld('DESK',{sichern:(name,daten)=>ipcRenderer.invoke('sichern',name,daten)});
let t=null;
ipcRenderer.on('gespeichert',(e,m)=>{let d=document.getElementById('desk-info');if(!d){d=document.createElement('div');d.id='desk-info';d.setAttribute('role','status');d.style.cssText='position:fixed;right:16px;bottom:16px;max-width:420px;background:#17324d;color:#fff;padding:12px 16px;border-radius:10px;font:14px/1.4 system-ui,sans-serif;z-index:2147483647;box-shadow:0 6px 24px rgba(0,0,0,.3);word-break:break-word;cursor:pointer';d.onclick=()=>d.remove();document.body.appendChild(d)}
 d.textContent=m.text||(m.abbruch?'Nicht gespeichert: '+m.name:'Gespeichert: '+m.name+' — Ordner: '+m.ordner);clearTimeout(t);t=setTimeout(()=>d.remove(),8000)});
