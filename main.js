/* Desktop-Hülle für "Trockenbau Geldverteiler" und "Mein Geldverteiler" (Linux und Windows).
   Die App selbst liegt unverändert im Ordner app/ (Kopie aus GitHub, siehe prepare.js). */
const {app,BrowserWindow,Menu,protocol,session,shell,dialog,ipcMain,nativeTheme}=require('electron');
const path=require('path'),fs=require('fs'),http=require('http');
const CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'desktop.json'),'utf8'));
const {wohin,frei}=require('./ablage.js');
const ORIGIN='app://'+CFG.id,START=ORIGIN+'/index.html',ROOT=path.join(__dirname,'app');
const ICON=path.join(ROOT,'icon-512.png');
const NETZ=['www.googleapis.com','oauth2.googleapis.com','api.anthropic.com'];
const MIME={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',png:'image/png',webmanifest:'application/manifest+json',txt:'text/plain; charset=utf-8'};

protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
app.setName(CFG.name);
/* keine Hintergrund-Downloads des Browser-Kerns */
app.commandLine.appendSwitch('disable-component-update');app.commandLine.appendSwitch('disable-features','SpellcheckService,OptimizationHints,MediaRouter');
if(process.platform==='win32')app.setAppUserModelId(CFG.appId);
/* Daten immer am selben Ort, unabhängig vom Anzeigenamen */
if(!app.commandLine.hasSwitch('user-data-dir'))app.setPath('userData',path.join(app.getPath('appData'),CFG.id+'-desktop'));

let win=null,fertig=false;
const optF=()=>path.join(app.getPath('userData'),'desktop-einstellungen.json');
const opt=()=>{try{return JSON.parse(fs.readFileSync(optF(),'utf8'))}catch(e){return {}}};
const setOpt=o=>{try{fs.mkdirSync(path.dirname(optF()),{recursive:true});fs.writeFileSync(optF(),JSON.stringify(Object.assign(opt(),o),null,1))}catch(e){}};
const basis=()=>opt().ordner||path.join(app.getPath('documents'),CFG.name);

/* Nur ein Fenster je Programm: zwei gleichzeitig könnten sich gegenseitig Daten überschreiben */
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.show();win.focus()}});
 app.whenReady().then(start);
}
app.on('window-all-closed',()=>app.quit());

/* ---------- Google-Anmeldung über den normalen Browser ---------- */
let gSrv=[],gTimer=null;
const gAus=()=>{clearTimeout(gTimer);gSrv.forEach(s=>{try{s.close();s.closeAllConnections()}catch(e){}});gSrv=[]};
const zurueck=hash=>{if(win)win.loadURL(START+'?g='+Date.now()+'#'+hash)};
const SEITE=`<!doctype html><html lang="de"><meta charset="utf-8"><title>Anmeldung</title><body style="font:18px system-ui,sans-serif;text-align:center;padding:15vh 20px"><h1 id="h">Einen Moment …</h1><p id="p"></p><script>
var h=location.hash.slice(1);history.replaceState(null,'','/');
fetch('/fertig',{method:'POST',headers:{'content-type':'text/plain'},body:h}).then(function(r){if(!r.ok)throw 0;document.getElementById('h').textContent='Fertig';document.getElementById('p').textContent='Dieses Fenster kann geschlossen werden. Weiter geht es im Programm.'}).catch(function(){document.getElementById('h').textContent='Das hat nicht geklappt';document.getElementById('p').textContent='Bitte im Programm noch einmal auf die Google-Anmeldung klicken.'})
</script></body></html>`;
async function google(url){
 const u=new URL(url),state=u.searchParams.get('state')||'';
 /* stille Anmeldung beim Start: würde bei jedem Öffnen den Browser aufmachen, deshalb direkt "Anmeldung nötig" melden */
 if(u.searchParams.get('prompt')==='none'){zurueck('error=login_required&state='+encodeURIComponent(state));return}
 gAus();
 const hosts=['localhost:'+CFG.port,'127.0.0.1:'+CFG.port];
 const antwort=(q,r)=>{
  if(!hosts.includes(q.headers.host)){r.writeHead(403).end();return}
  if(q.method==='POST'&&q.url==='/fertig'){
   if(q.headers.origin!=='http://localhost:'+CFG.port){r.writeHead(403).end();return}
   let b='';q.on('data',d=>{b+=d;if(b.length>20000)q.destroy()});
   q.on('end',()=>{const p=new URLSearchParams(b);
    if(!state||p.get('state')!==state||!(p.get('access_token')||p.get('error'))){r.writeHead(400).end();return}
    r.writeHead(200,{'content-type':'text/plain','connection':'close'}).end('ok');setTimeout(gAus,500);
    zurueck(p.toString());if(win){win.show();win.focus()}});return}
  if(q.method==='GET'&&new URL(q.url,'http://localhost').pathname==='/'){r.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store','referrer-policy':'no-referrer'}).end(SEITE);return}
  r.writeHead(404).end()};
 const lauschen=host=>new Promise(res=>{const s=http.createServer(antwort);s.once('error',()=>res(false));s.listen(CFG.port,host,()=>{gSrv.push(s);res(true)})});
 const v4=await lauschen('127.0.0.1');await lauschen('::1');
 if(!v4){gAus();dialog.showErrorBox('Google-Anmeldung','Der Anschluss '+CFG.port+' ist auf diesem Rechner belegt. Bitte den Rechner neu starten und es noch einmal versuchen.');return}
 gTimer=setTimeout(gAus,5*60000);
 u.searchParams.set('redirect_uri',CFG.redirect);
 shell.openExternal(u.toString());
}
const istGoogle=u=>/^https:\/\/accounts\.google\.com\/o\/oauth2\//.test(u);
const aussen=u=>{if(/^(https|mailto|tel):/i.test(u))shell.openExternal(u)};

/* ---------- Dateien ablegen ---------- */
const melden=m=>{if(win)win.webContents.send('gespeichert',m)};
/* Fertiger E-Mail-Entwurf mit Anhang: gleich im Mailprogramm öffnen. Gesendet wird erst dort, von Hand. */
async function mailAuf(p){const f=await shell.openPath(p).catch(()=>'x');melden({text:f?'E-Mail-Entwurf gespeichert, aber kein Mailprogramm gefunden. Ordner: '+path.dirname(p):'E-Mail-Entwurf wird im Mailprogramm geöffnet: '+path.basename(p)});if(f)shell.showItemInFolder(p)}
function ablegen(ev,item){
 const name=item.getFilename(),mail=/\.eml$/i.test(name),fragen=!!opt().fragen&&!mail;
 const ziel=path.join(basis(),wohin(CFG.id,name));
 try{fs.mkdirSync(ziel,{recursive:true});
  if(fragen)item.setSaveDialogOptions({defaultPath:path.join(ziel,name)});else item.setSavePath(frei(path.join(ziel,name)))
 }catch(e){item.setSaveDialogOptions({defaultPath:path.join(app.getPath('documents'),name)})}
 item.once('done',(e,st)=>{const p=item.getSavePath();
  if(st==='completed'){setOpt({letzte:p});if(mail)mailAuf(p);else melden({name:path.basename(p),ordner:path.dirname(p)})}
  else if(st!=='cancelled'||!fragen)dialog.showErrorBox('Nicht gespeichert','„'+name+'“ konnte nicht gespeichert werden.\n\nBitte prüfen, ob auf der Festplatte noch Platz ist und der Ordner beschreibbar ist:\n'+ziel);
  else melden({abbruch:true,name})});
}
/* Automatische Sicherung: nur eigene Seite, nur erlaubte Namen, immer derselbe Ordner. Es bleiben 20 je 24 Stunden, 30 Tage und 12 Monate. */
ipcMain.handle('sichern',async(e,name,daten)=>{
 if(!win||e.sender!==win.webContents||!e.senderFrame||!e.senderFrame.url.startsWith(ORIGIN+'/'))throw Error('nicht erlaubt');
 if(!/^sicherung_\d{8}_\d{4}Uhr\.zip$/.test(String(name))||!(daten instanceof Uint8Array)||daten.length>1.5e9)throw Error('ungültig');
 const dir=path.join(basis(),wohin(CFG.id,'X_Sicherung.zip'),'Automatisch'),ziel=path.join(dir,name),tmp=ziel+'.teil';
 await fs.promises.mkdir(dir,{recursive:true});await fs.promises.writeFile(tmp,daten);await fs.promises.rename(tmp,ziel);
 const L=(await fs.promises.readdir(dir)).filter(n=>/^sicherung_\d{8}_\d{4}Uhr\.zip$/.test(n)).sort().reverse(),tag={},mon={};
 for(let i=0;i<L.length;i++){const n=L[i],z=+new Date(+n.slice(10,14),n.slice(14,16)-1,+n.slice(16,18),+n.slice(19,21),+n.slice(21,23)),alt=Date.now()-z,T=n.slice(10,18),M=n.slice(10,16);
  const bleibt=i===0||(alt<864e5&&i<20)||(!tag[T]&&alt<31*864e5)||(!mon[M]&&alt<366*864e5);tag[T]=mon[M]=1;if(!bleibt)await fs.promises.unlink(path.join(dir,n)).catch(()=>{})}
 return true});
async function ordnerWaehlen(){const r=await dialog.showOpenDialog(win,{title:'Ordner für gespeicherte Dateien',defaultPath:basis(),properties:['openDirectory','createDirectory']});if(!r.canceled&&r.filePaths[0])setOpt({ordner:r.filePaths[0]})}
async function ordnerAuf(){const b=basis();try{fs.mkdirSync(b,{recursive:true})}catch(e){}const f=await shell.openPath(b);if(f)dialog.showErrorBox('Ordner','Der Ordner lässt sich nicht öffnen:\n'+b)}

function menue(){Menu.setApplicationMenu(Menu.buildFromTemplate([
 {label:'Datei',submenu:[
  {label:'Ordner mit gespeicherten Dateien öffnen',accelerator:'CmdOrCtrl+O',click:ordnerAuf},
  {label:'Speicherordner ändern …',click:ordnerWaehlen},
  {label:'Vor jedem Speichern nach dem Ort fragen',type:'checkbox',checked:!!opt().fragen,click:m=>setOpt({fragen:m.checked})},
  {type:'separator'},{label:'Beenden',accelerator:'CmdOrCtrl+Q',click:()=>win&&win.close()}]},
 {label:'Bearbeiten',submenu:[{label:'Rückgängig',role:'undo'},{label:'Wiederholen',role:'redo'},{type:'separator'},{label:'Ausschneiden',role:'cut'},{label:'Kopieren',role:'copy'},{label:'Einfügen',role:'paste'},{label:'Alles markieren',role:'selectAll'}]},
 {label:'Ansicht',submenu:[{label:'Größer',role:'zoomIn',accelerator:'CmdOrCtrl+Plus'},{label:'Größer',role:'zoomIn',accelerator:'CmdOrCtrl+=',visible:false},{label:'Kleiner',role:'zoomOut'},{label:'Normale Größe',role:'resetZoom'},{type:'separator'},{label:'Vollbild',role:'togglefullscreen'}]},
 {label:'Hilfe',submenu:[
  {label:'Google-Abgleich einrichten',click:()=>dialog.showMessageBox(win,{type:'info',title:'Google-Abgleich',message:'Einmalig in der Google Cloud Console eintragen',detail:'APIs & Dienste → Anmeldedaten → deinen OAuth-Client öffnen → „Autorisierte Weiterleitungs-URIs“ → URI hinzufügen:\n\n'+CFG.redirect+'\n\nDie bisherige Adresse bleibt stehen. Die Client-ID in der App ist dieselbe wie auf dem iPhone. Die Anmeldung öffnet sich im normalen Browser.',buttons:['Adresse kopieren','Schließen'],defaultId:0,cancelId:1}).then(r=>{if(r.response===0)require('electron').clipboard.writeText(CFG.redirect)})},
  {label:'Wo liegen meine Daten?',click:()=>dialog.showMessageBox(win,{type:'info',title:'Speicherorte',message:'Speicherorte auf diesem Rechner',detail:'Daten der App:\n'+app.getPath('userData')+'\n\nGespeicherte Dateien (PDF, ZIP, CSV):\n'+basis()+'\n\nFür Sicherungen immer die Komplettsicherung in der App verwenden.'})},
  {label:'Über',click:()=>dialog.showMessageBox(win,{type:'info',title:'Über',message:CFG.name,detail:'App-Version '+CFG.appVersion+'\nDesktop-Programm '+app.getVersion()+'\n© 2026 Miroslav Bojanic'})}]}]))}

function start(){
 const ses=session.defaultSession;
 try{ses.setSpellCheckerLanguages([])}catch(e){}
 ses.setSpellCheckerEnabled(false);
 protocol.handle('app',async rq=>{const u=new URL(rq.url);if(u.host!==CFG.id)return new Response('',{status:404});
  let n=decodeURIComponent(u.pathname).replace(/^\/+/,'')||'index.html';const f=path.normalize(path.join(ROOT,n));
  if(!f.startsWith(ROOT+path.sep))return new Response('',{status:403});
  try{const b=await fs.promises.readFile(f);return new Response(b,{headers:{'content-type':MIME[f.split('.').pop()]||'application/octet-stream','cache-control':'no-cache'}})}catch(e){return new Response('Nicht gefunden',{status:404})}});
 /* Das Programm darf nur mit den drei Diensten sprechen, die der Nutzer selbst einrichtet */
 ses.webRequest.onBeforeRequest((d,cb)=>{let ok=true;try{const u=new URL(d.url);if(/^(https?|wss?|ftp):$/.test(u.protocol))ok=u.protocol==='https:'&&(NETZ.includes(u.host)||(u.host==='accounts.google.com'&&d.resourceType==='mainFrame'))}catch(e){ok=false}cb({cancel:!ok})});
 ses.webRequest.onHeadersReceived({urls:NETZ.map(h=>'https://'+h+'/*')},(d,cb)=>{const h={};for(const k in d.responseHeaders)if(!/^access-control-allow-origin$/i.test(k))h[k]=d.responseHeaders[k];h['access-control-allow-origin']=[ORIGIN];cb({responseHeaders:h})});
 const darf=p=>['clipboard-sanitized-write','persistent-storage','fullscreen'].includes(p);
 ses.setPermissionRequestHandler((w,p,cb)=>cb(darf(p)));ses.setPermissionCheckHandler((w,p)=>darf(p));
 ses.on('will-download',ablegen);
 menue();
 const g=opt().fenster||{};
 win=new BrowserWindow({width:g.width||1200,height:g.height||860,x:g.x,y:g.y,minWidth:380,minHeight:500,show:false,title:CFG.name,icon:ICON,backgroundColor:nativeTheme.shouldUseDarkColors?'#0f1418':'#f2f4f6',webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,plugins:true,spellcheck:false}});
 if(g.max)win.maximize();
 win.once('ready-to-show',()=>win.show());
 win.on('page-title-updated',e=>e.preventDefault());
 schutz(win.webContents);
 win.webContents.on('will-prevent-unload',e=>e.preventDefault());
 win.webContents.on('render-process-gone',(e,d)=>{if(!fertig&&d.reason!=='clean-exit'){dialog.showErrorBox(CFG.name,'Die Anzeige musste neu geladen werden. Gespeicherte Daten sind nicht betroffen.');win.loadURL(START)}});
 /* Beim Schließen kurz warten, damit die letzte Eingabe sicher verschlüsselt gespeichert ist */
 win.on('close',e=>{if(fertig)return;e.preventDefault();fertig=true;
  const b=win.getNormalBounds();setOpt({fenster:Object.assign({},b,{max:win.isMaximized()})});
  win.hide();setTimeout(()=>{ses.flushStorageData();setTimeout(()=>win.destroy(),300)},1200)});
 win.on('closed',()=>{win=null;gAus();app.quit()});
 win.loadURL(START);
}
/* Navigation: eigene Seiten im Programm, alles andere im normalen Browser */
function schutz(wc){
 wc.on('will-navigate',(e)=>{const u=e.url;if(istGoogle(u)){e.preventDefault();google(u)}else if(!u.startsWith(ORIGIN+'/')){e.preventDefault();aussen(u)}});
 wc.setWindowOpenHandler(({url})=>{
  if(url.startsWith(ORIGIN+'/')||url.startsWith('blob:'+ORIGIN))return {action:'allow',overrideBrowserWindowOptions:{width:900,height:860,icon:ICON,autoHideMenuBar:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,plugins:true,preload:undefined}}};
  aussen(url);return {action:'deny'}});
 wc.on('did-create-window',w=>schutz(w.webContents));
 wc.on('context-menu',(e,p)=>{const t=[];if(p.isEditable)t.push({label:'Ausschneiden',role:'cut',enabled:p.editFlags.canCut});if(p.isEditable||p.selectionText)t.push({label:'Kopieren',role:'copy',enabled:p.editFlags.canCopy});if(p.isEditable)t.push({label:'Einfügen',role:'paste',enabled:p.editFlags.canPaste},{label:'Alles markieren',role:'selectAll'});if(t.length)Menu.buildFromTemplate(t).popup()});
}
