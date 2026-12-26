/* In welchen Ordner gehört eine Datei? Entscheidet nur nach dem Dateinamen, den die App vergibt. */
const path=require('path'),fs=require('fs');
const REGELN={
 trockenbau:[
  [/_Sicherung[_.]|Sicherung.*\.json$/i,'01_Sicherungen'],
  [/Steuerb|EXTF_|_Buchungen_|_Ausgangsrechnungen_|_Auswertung_/i,'06_Steuerberater'],
  [/Kundenakte|Kundendaten/i,'07_Kundendaten'],
  [/Nachweise|Bescheinigung|Mindestlohn/i,'08_Bescheinigungen'],
  [/Bautagebuch/i,'10_Bautagebuch'],
  [/Aufmass|Leistungsverzeichnis|_LV[_.]/i,'05_Leistungsverzeichnisse'],
  [/Angebot/i,'04_Angebote'],
  [/Rechnung|Gutschrift|Storno|Mahnung|Erinnerung|Abschlag/i,'03_Ausgangsrechnungen'],
  [/Stunden|Termine|\.(csv|ics)$/i,'09_Listen'],
  [/./,'99_Sonstige']],
 geldverteiler:[
  [/_Sicherung|\.gvb$/i,'00_Sicherungen'],
  [/Steuerb/i,'09_Steuerbuero'],
  [/Rechnung|Gutschrift|Mahnung/i,'02_Ausgangsrechnungen'],
  [/Quittung/i,'03_Quittungen'],
  [/Kassenbuch/i,'05_Kassenbuch'],
  [/Kunde|Datenauskunft/i,'07_Kundendaten'],
  [/Protokoll/i,'08_Protokoll'],
  [/Eigenbeleg/i,'01_Eingangsrechnungen'],
  [/./,'99_Sonstige']]};
exports.wohin=(id,name)=>REGELN[id].find(r=>r[0].test(name))[1];
/* vorhandene Dateien nie überschreiben: Name (2).pdf */
exports.frei=p=>{if(!fs.existsSync(p))return p;const e=path.extname(p),b=p.slice(0,p.length-e.length);let i=2;while(fs.existsSync(b+' ('+i+')'+e))i++;return b+' ('+i+')'+e};
