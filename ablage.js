/* In welchen Ordner gehört eine Datei? Entscheidet nur nach dem Dateinamen, den die App vergibt.
   Geprüft wird die feste Stelle im Namen, damit Kunden- oder Baustellennamen nichts verschieben. */
const path=require('path'),fs=require('fs');
const REGELN={
 /* Datum_Art_Nummer_Kunde_BV-….pdf   Kürzel_Art_Zeitraum.zip   Nummer_TTMMJJ_Lieferant.pdf */
 trockenbau:[
  [/\.eml$/i,'11_E-Mail_Entwuerfe'],
  [/^\d{4}-\d{2}-\d{2}_(Angebot|Nachtragsangebot)[_.]/i,'04_Angebote'],
  [/^\d{4}-\d{2}-\d{2}_Aufmass[_.]/i,'05_Leistungsverzeichnisse'],
  [/^\d{4}-\d{2}-\d{2}_/,'03_Ausgangsrechnungen'],
  [/(^|_)(Sicherung(-nur-Daten)?|Gesamtarchiv)[_.]/i,'01_Sicherungen'],
  [/^EXTF_|_(Steuerbuero|DATEV|Buchungen|Ausgangsrechnungen|Auswertung)[_.]/i,'06_Steuerberater'],
  [/_Kundenakte[_.]/i,'07_Kundendaten'],
  [/^Mindestlohnerklaerung[_.]|_Nachweise[_.]/i,'08_Bescheinigungen'],
  [/_(\d{6}|\d{4}-\d{2}-\d{2})_(Finanzamt|Freistellung|USt1TG|SOKA|Krankenkasse|BG-BAU|Mindestlohn|Gewerbe|Betriebshaftpflicht|[^_]*(schein|nachweis|bestaetigung|unbedenklich|erklaerung|versicherung))/i,'08_Bescheinigungen'],
  [/_Bautagebuch[_.]/i,'10_Bautagebuch'],
  [/(^|_)(Stunden|Stundenzettel|Termine?|Aktivitaetsprotokoll)[_.]/i,'09_Listen'],
  [/^[^_]+_(\d{6}|\d{4}-\d{2}-\d{2})_/,'02_Eingangsrechnungen'],
  [/./,'99_Sonstige']],
 /* Nummer_TTMMJJJJ_Art_Kunde.pdf   Firma_Art_Zeitraum.zip */
 geldverteiler:[
  [/\.eml$/i,'10_E-Mail_Entwuerfe'],
  [/^([^_]+_)?\d{8}_(E-Rechnung|E-Gutschrift|Rechnung|Stornorechnung)[_.]/i,'02_Ausgangsrechnungen'],
  [/^([^_]+_)?\d{8}_Quittung[_.]/i,'03_Quittungen'],
  [/^([^_]+_)?\d{8}_Datenauskunft[_.]/i,'07_Kundendaten'],
  [/^([^_]+_)?\d{8}_/,'01_Eingangsrechnungen'],
  [/(^|_)(Sicherung(-nur-Daten)?|Gesamtarchiv)[_.]|\.gvb$/i,'00_Sicherungen'],
  [/^EXTF_|_(Steuerbuero|DATEV|Buchungen|Bericht|Bewirtungsbelege)[_.]/i,'09_Steuerbuero'],
  [/(^|_)Kassenbuch[_.]/i,'05_Kassenbuch'],
  [/_Protokoll[_.]/i,'08_Protokoll'],
  [/./,'99_Sonstige']]};
exports.wohin=(id,name)=>REGELN[id].find(r=>r[0].test(name))[1];
/* vorhandene Dateien nie überschreiben: Name (2).pdf */
exports.frei=p=>{if(!fs.existsSync(p))return p;const e=path.extname(p),b=p.slice(0,p.length-e.length);let i=2;while(fs.existsSync(b+' ('+i+')'+e))i++;return b+' ('+i+')'+e};
