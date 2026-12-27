/* node prepare.js <trockenbau|geldverteiler> <Ordner mit der Web-App> <Zielordner>
   Kopiert die Web-App unverändert und passt nur Stellen an, die am Rechner anders sein müssen. */
const fs=require('fs'),path=require('path');
const [,,id,src,out]=process.argv;
const A={trockenbau:{name:'Trockenbau Geldverteiler',exe:'trockenbau-geldverteiler',port:47115,appId:'de.bojanic.trockenbau.desktop',desc:'Liquidität, Steuerrücklagen, Angebote und Rechnungen für Trockenbau-Unternehmen'},
 geldverteiler:{name:'Mein Geldverteiler',exe:'mein-geldverteiler',port:47116,appId:'de.bojanic.geldverteiler.desktop',desc:'Einnahmen, Ausgaben, Rücklagen und Rechnungen für Kleinunternehmen'}}[id];
if(!A)throw Error('App unbekannt: '+id);
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(path.join(out,'app'),{recursive:true});
const weg=/^(.*\.md|sbom\.json|PrivacyInfo\.xcprivacy|bild-.*\.jpg|build.*\.yml|package.*\.json|capacitor\.config\.json|werbung\.html|sw\.js|\..*)$/;
for(const f of fs.readdirSync(src))if(!weg.test(f)&&fs.statSync(path.join(src,f)).isFile())fs.copyFileSync(path.join(src,f),path.join(out,'app',f));
const I=path.join(out,'app','index.html');let h=fs.readFileSync(I,'utf8');
const ersetze=(a,b,min)=>{const n=h.split(a).length-1;if(n<min)throw Error('Stelle nicht gefunden: '+a);h=h.split(a).join(b)};
const redirect='http://localhost:'+A.port+'/';
if(id==='trockenbau')ersetze('esc(location.origin+location.pathname)',"'"+redirect+"'",1);
else{ersetze("function gdRedir(){return location.origin+location.pathname.replace(/index\\.html$/,'')}","function gdRedir(){return '"+redirect+"'}",1);
 ersetze("(SA?location.origin+location.pathname.replace(/index\\.html$/,''):'')","''",1)}
/* Diktat: die Spracherkennung des Browsers gibt es im Programm nicht, dafür die des Betriebssystems */
ersetze('window.SpeechRecognition||window.webkitSpeechRecognition','null',1);
ersetze('Tippe jetzt auf das Mikrofon der Tastatur und sprich.','Zum Diktieren unter Windows: Windows-Taste + H drücken und sprechen.',1);
/* E-Mail: der Entwurf wird hier nicht nur gespeichert, sondern gleich geöffnet (main.js, mailAuf) */
ersetze('Es wird ein fertiger E-Mail-Entwurf mit Anhang gespeichert. Öffne ihn, prüfe ihn und sende ihn ab.','Der fertige E-Mail-Entwurf mit Anhang öffnet sich im Mailprogramm. Prüfe ihn und sende ihn dort ab.',1);
if(id==='trockenbau')ersetze('Čuva se gotov nacrt e-poruke sa prilogom. Otvori ga, proveri i pošalji.','Gotov nacrt e-poruke sa prilogom otvara se u programu za poštu. Proveri ga i tamo pošalji.',1);
fs.writeFileSync(I,h);
const appVersion=(h.match(/APPV\s*=\s*'([^']+)'/)||[])[1];if(!appVersion)throw Error('Version nicht gefunden');
const version=/^\d+\.\d+\.\d+$/.test(appVersion)?appVersion:appVersion+'.0.0';
fs.writeFileSync(path.join(out,'desktop.json'),JSON.stringify({id,name:A.name,appId:A.appId,port:A.port,redirect,appVersion},null,1));
for(const f of ['main.js','preload.js','ablage.js'])fs.copyFileSync(path.join(__dirname,f),path.join(out,f));
fs.mkdirSync(path.join(out,'build'),{recursive:true});
fs.copyFileSync(path.join(out,'app',fs.existsSync(path.join(out,'app','icon-1024.png'))?'icon-1024.png':'icon-512.png'),path.join(out,'build','icon.png'));
const N=A.name.replace(/ /g,'_');
fs.writeFileSync(path.join(out,'package.json'),JSON.stringify({name:A.exe,productName:A.name,version,description:A.desc,main:'main.js',private:true,license:'UNLICENSED',homepage:'https://mikimaus85.github.io/',
 author:{name:'Miroslav Bojanic',email:'bojanicm041285@gmail.com'},desktopName:A.exe+'.desktop',
 build:{appId:A.appId,productName:A.name,electronVersion:JSON.parse(fs.readFileSync(path.join(__dirname,'package.json'))).devDependencies.electron,electronLanguages:['de','en-US','sr'],compression:'maximum',npmRebuild:false,publish:null,
  files:['main.js','preload.js','ablage.js','desktop.json','app/**/*'],directories:{output:'dist',buildResources:'build'},
  linux:{syncDesktopName:true,target:[{target:'AppImage',arch:['x64']},{target:'deb',arch:['x64']}],category:'Office',executableName:A.exe,icon:'build/icon.png',artifactName:N+'_Linux_${version}.${ext}'},
  win:{target:[{target:'dir',arch:['x64']}],executableName:A.exe,icon:'build/icon.png'}}},null,1));
console.log(A.name,appVersion,'bereit in',out);
