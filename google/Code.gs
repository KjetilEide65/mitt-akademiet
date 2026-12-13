// Mottak av svar fra testnettstedet «Mitt Akademiet – test av forsider».
// Limes inn i Utvidelser > Apps Script i et Google-regneark. Se README.md.

var ARK = 'Svar';
var KEYS = ['A', 'B', 'C', 'D'];
var VISNINGER = ['mobil', 'mac'];
var VISNING_NAVN = { mobil: 'Mobilutgaven', mac: 'Mac-utgaven' };
var ROLLER = ['Elev på Vg1', 'Elev på Vg2', 'Elev på Vg3', 'Privatist eller nettelev', 'Ansatt', 'Annet'];
var VIKTIG = ['Hva jeg har nå og senere i dag', 'Plan for hele uka', 'Frister og oppgaver', 'Målene mine og framgangen min', 'En KI-trener som hjelper meg i gang', 'Meldinger fra mentor og lærere', 'Hva som skjer i klassen og på skolen', 'Rekke og merker', 'Karakterer og tilbakemeldinger'];
var KOL = ['tidspunkt', 'id', 'sett', 'visning', 'rolle', 'rekkefolge'];
KEYS.forEach(function (k) { KOL.push(k + '_lyst', k + '_lett', k + '_kommentar'); });
KOL.push('best', 'verst', 'viktigst', 'mangler');

// Kjør denne én gang før nettappen tas i bruk.
function oppsett() {
  var ss = SpreadsheetApp.getActive();
  var s = ss.getSheetByName(ARK) || ss.insertSheet(ARK);
  if (s.getLastRow() === 0) s.appendRow(KOL);
  s.setFrozenRows(1);
  oppsummer();
}

function doGet() {
  return ContentService.createTextOutput('Svarmottaket er oppe.');
}

function doPost(e) {
  var ut = { ok: false };
  var laas = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    var id = tekst(d.id, 80);
    if (!id || ROLLER.indexOf(d.rolle) < 0) throw new Error('ugyldig svar');
    laas.waitLock(20000);
    var s = SpreadsheetApp.getActive().getSheetByName(ARK);
    var finnes = s.getLastRow() > 1 && s.getRange(2, 2, s.getLastRow() - 1, 1).createTextFinder(id).matchEntireCell(true).findNext();
    if (!finnes) {
      var rad = [new Date(), id, tekst(d.sett, 20), VISNINGER.indexOf(d.visning) >= 0 ? d.visning : '', d.rolle, /^[ABCD]{4}$/.test(d.rekkefolge) ? d.rekkefolge : ''];
      KEYS.forEach(function (k) { rad.push(tall(d[k + '_lyst']), tall(d[k + '_lett']), tekst(d[k + '_kommentar'], 600)); });
      var viktig = (Array.isArray(d.viktigst) ? d.viktigst : []).filter(function (v) { return VIKTIG.indexOf(v) >= 0; }).slice(0, 3);
      rad.push(KEYS.indexOf(d.best) >= 0 ? d.best : '', KEYS.concat(['Ingen']).indexOf(d.verst) >= 0 ? d.verst : '', viktig.join(' | '), tekst(d.mangler, 600));
      s.appendRow(rad);
      oppsummer();
    }
    ut.ok = true;
  } catch (err) {
    ut.error = String(err && err.message || err);
  } finally {
    try { laas.releaseLock(); } catch (x) {}
  }
  return ContentService.createTextOutput(JSON.stringify(ut)).setMimeType(ContentService.MimeType.JSON);
}

function tall(v) { var n = parseInt(v, 10); return n >= 1 && n <= 5 ? n : ''; }

// Kutter lange tekster og hindrer at tekst tolkes som formel i regnearket.
function tekst(v, maks) {
  var t = String(v == null ? '' : v).slice(0, maks);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

// Skriver arket «Oppsummering» på nytt ut fra alle svarene.
function oppsummer() {
  var ss = SpreadsheetApp.getActive();
  var s = ss.getSheetByName(ARK);
  var o = ss.getSheetByName('Oppsummering') || ss.insertSheet('Oppsummering');
  var rader = s.getLastRow() > 1 ? s.getRange(2, 1, s.getLastRow() - 1, KOL.length).getValues() : [];
  var kol = function (navn) { return KOL.indexOf(navn); };
  var snitt = function (utvalg, navn) {
    var v = utvalg.map(function (r) { return r[kol(navn)]; }).filter(function (x) { return typeof x === 'number'; });
    return v.length ? Math.round(10 * v.reduce(function (a, b) { return a + b; }, 0) / v.length) / 10 : '';
  };
  // Mobilutgaven og Mac-utgaven er ulike skisser, så de oppsummeres hver for seg.
  var per = function (vis) { return rader.filter(function (r) { return r[kol('visning')] === vis; }); };
  var ut = [['Antall svar', rader.length, 'Mobil: ' + per('mobil').length, 'Mac: ' + per('mac').length, '']];
  var fet = [];
  VISNINGER.forEach(function (vis) {
    var rv = per(vis);
    ut.push(['', '', '', '', '']);
    fet.push(ut.length + 1);
    ut.push([VISNING_NAVN[vis] + ' (' + rv.length + ' svar)', 'Lyst til å åpne (snitt 1–5)', 'Lett å se hva jeg bør gjøre (snitt 1–5)', 'Valgt som best', 'Valgt som den de helst ikke vil ha']);
    KEYS.forEach(function (k) {
      ut.push(['Forside ' + k, snitt(rv, k + '_lyst'), snitt(rv, k + '_lett'),
               rv.filter(function (r) { return r[kol('best')] === k; }).length, rv.filter(function (r) { return r[kol('verst')] === k; }).length]);
    });
    ut.push(['', '', '', '', '']);
    fet.push(ut.length + 1);
    ut.push([VISNING_NAVN[vis] + ': lyst til å åpne, per gruppe', 'Forside A', 'Forside B', 'Forside C', 'Forside D']);
    ROLLER.forEach(function (rolle) {
      var u = rv.filter(function (r) { return r[kol('rolle')] === rolle; });
      ut.push([rolle + ' (' + u.length + ' svar)'].concat(KEYS.map(function (k) { return u.length >= 5 ? snitt(u, k + '_lyst') : (u.length ? 'for få svar' : ''); })));
    });
  });
  ut.push(['', '', '', '', '']);
  fet.push(ut.length + 1);
  ut.push(['Viktigst på forsiden (alle svar)', 'Antall', '', '', '']);
  VIKTIG.forEach(function (v) {
    ut.push([v, rader.filter(function (r) { return String(r[kol('viktigst')]).split(' | ').indexOf(v) >= 0; }).length, '', '', '']);
  });
  o.clear();
  o.getRange(1, 1, ut.length, 5).setValues(ut);
  fet.forEach(function (n) { o.getRange(n, 1, 1, 5).setFontWeight('bold'); });
  o.setColumnWidth(1, 300);
}
