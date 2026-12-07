/**
 * Reto de Lectura — backend for the book-logging page.
 *
 * Bind this script to the (protected) Google Sheet that should receive the
 * readings: in the sheet, Extensions > Apps Script, paste this file, then
 * Deploy > New deployment > Web app, "Execute as: Me", "Who has access: Anyone".
 * Put the web app URL in index.html (RETO_CONFIG.ENDPOINT).
 *
 * Script properties (Project settings > Script properties):
 *   CLAVE  the group password people type once on their device.
 *
 * Sheets (created automatically on first use):
 *   Lecturas   one row per reading (the data the Google Form used to produce)
 *   Autores    one row per author; admins can edit it, it is the group's source of truth
 *   Jugadores  column A: player names, as they appear on their challenge sheets
 */

const LECTURAS_COLS = [
  'Fecha', 'Jugador(a)', 'Título', 'Autor/a', 'Páginas', 'Mes',
  'Género autor/a', 'Nacionalidad autor/a', 'Año original',
  'Tipo', 'Ficción', 'Géneros (Wikidata)', 'Idioma original', 'Idioma leído', 'Traducción',
  'Formato', 'Fuente', 'Lo tenía antes', 'Calificación', 'POC (personal)',
  'Datos del libro', 'Datos del autor/a', 'Revisar', 'Línea para la hoja de retos'
];
const AUTORES_COLS = ['Clave', 'Nombre', 'Género', 'Nacionalidad', 'Idiomas', 'Fuente', 'Agregado'];

function doGet(e) {
  const p = e.parameter || {};
  if (!claveOk_(p.clave)) return json_({ ok: false, error: 'clave' });
  if (p.action === 'inicio') {
    return json_({ ok: true, jugadores: jugadores_(), autores: autores_(), libros: libros_() });
  }
  if (p.action === 'mis') {
    return json_({ ok: true, lecturas: misLecturas_(p.jugador || '') });
  }
  return json_({ ok: false, error: 'accion' });
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'json' }); }
  if (!claveOk_(d.clave)) return json_({ ok: false, error: 'clave' });
  const l = d.lectura || {}, a = d.autor || {};
  if (!l.jugador || !l.title || !l.author || !(Number(l.pages) >= 49)) return json_({ ok: false, error: 'datos' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const flags = (l.flags || []).slice();
    const prev = upsertAutor_(a);
    if (prev && (prev.gender !== a.gender || prev.nat !== a.nat)) {
      flags.push('Datos del autor/a distintos a la lista del grupo (' + prev.gender + ', ' + prev.nat + ')');
    }
    const row = [
      new Date(), l.jugador, l.title, l.author, Number(l.pages), l.mes,
      a.gender || l.gender, a.nat || l.nat, l.year,
      l.forma, l.fic, l.generos, l.orig, l.idioma, l.trad,
      l.formato, l.fuente, l.antes, l.cal ? '⭐'.repeat(Number(l.cal)) : '', l.poc,
      l.src, l.autorSrc, flags.join('; '), '"' + l.title + '", ' + l.author
    ];
    sheet_('Lecturas', LECTURAS_COLS).appendRow(row.map(clean_));
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/**
 * Run once from the editor (select "configurar" and press Run). It creates the
 * three tabs with their headers and asks Google for permission to use the sheet.
 */
function configurar() {
  const ss = SpreadsheetApp.getActive();
  const lect = sheet_('Lecturas', LECTURAS_COLS);
  sheet_('Autores', AUTORES_COLS);
  const jug = sheet_('Jugadores', ['Nombre']);
  [lect, ss.getSheetByName('Autores'), jug].forEach(sh => sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold'));
  const hoja1 = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (hoja1 && hoja1.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(hoja1);
  const falta = PropertiesService.getScriptProperties().getProperty('CLAVE') ? '' :
    ' Falta crear la propiedad CLAVE en Configuración del proyecto.';
  Logger.log('Listo: pestañas Lecturas, Autores y Jugadores.' + falta);
}

/* ---------- helpers ---------- */

function claveOk_(c) {
  const clave = PropertiesService.getScriptProperties().getProperty('CLAVE');
  return !!clave && String(c || '') === clave;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_(name, cols) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (cols) { sh.appendRow(cols); sh.setFrozenRows(1); }
  }
  return sh;
}

// Avoid formula injection: a cell starting with = + - @ is stored as text.
function clean_(v) {
  if (typeof v === 'string' && /^[=+\-@]/.test(v)) return "'" + v;
  return v;
}

function norm_(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
}

function rows_(name, cols) {
  const v = sheet_(name, cols).getDataRange().getValues();
  return v.slice(1);
}

function jugadores_() {
  return rows_('Jugadores', ['Nombre']).map(r => String(r[0]).trim()).filter(String);
}

function autores_() {
  return rows_('Autores', AUTORES_COLS).filter(r => r[1]).map(r => ({
    name: r[1], gender: r[2], nat: r[3], langs: String(r[4] || '').split(', ').filter(String), src: 'grupo'
  }));
}

// Returns the author as the group had it before, or null if new (and adds it).
function upsertAutor_(a) {
  if (!a || !a.name) return null;
  const sh = sheet_('Autores', AUTORES_COLS);
  const key = norm_(a.name);
  const v = sh.getDataRange().getValues();
  for (let i = 1; i < v.length; i++) {
    if (v[i][0] === key) return { gender: v[i][2], nat: v[i][3] };
  }
  sh.appendRow([key, a.name, a.gender, a.nat, (a.langs || []).join(', '), a.src || 'manual', new Date()].map(clean_));
  return null;
}

// Books already logged by the group, without who read them.
function libros_() {
  const seen = {}, out = [];
  rows_('Lecturas', LECTURAS_COLS).forEach(r => {
    const k = norm_(r[2]) + norm_(r[3]);
    if (!r[2] || seen[k]) return;
    seen[k] = 1;
    out.push({ title: r[2], author: r[3], pages: r[4], year: r[8], forma: r[9], fic: r[10], generos: r[11], orig: r[12] });
  });
  return out;
}

function misLecturas_(jugador) {
  if (!jugador) return [];
  return rows_('Lecturas', LECTURAS_COLS)
    .filter(r => String(r[1]) === jugador)
    .map(r => ({ title: r[2], author: r[3], pages: r[4], mes: r[5], flags: r[22] ? String(r[22]).split('; ') : [] }));
}
