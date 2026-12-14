/**
 * Command center — data script.
 * Lives inside the "Command center data" Google Sheet and hands the app its data.
 *
 * Setup: replace CHANGE-ME below with your own private key (12+ characters),
 * then Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 * Never commit your real key anywhere public.
 */
const KEY = 'CHANGE-ME';

const TABS = {
  Tasks: ['id', 'date', 'kind', 'biz', 'title', 'detail', 'time', 'time24', 'done', 'doneAt', 'late', 'src', 'created'],
  Notes: ['id', 'date', 'type', 'biz', 'who', 'body', 'created'],
};

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    if (KEY === 'CHANGE-ME' || KEY.length < 12) throw new Error('Set a private key in the script first.');
    if (req.key !== KEY) throw new Error('Wrong key.');
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      out = handle(req);
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() {
  return ContentService.createTextOutput('Command center data script is running.');
}

function handle(req) {
  switch (req.action) {
    case 'all':
      return { ok: true, tasks: readTab('Tasks'), notes: readTab('Notes') };
    case 'upsertTask':
      upsert('Tasks', req.item);
      return { ok: true };
    case 'deleteTask':
      remove('Tasks', req.id);
      return { ok: true };
    case 'upsertNote':
      upsert('Notes', req.item);
      return { ok: true };
    case 'deleteNote':
      remove('Notes', req.id);
      return { ok: true };
    default:
      throw new Error('Unknown action.');
  }
}

function tab(name) {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!s) throw new Error('Missing tab: ' + name);
  return s;
}

function readTab(name) {
  const s = tab(name);
  const cols = TABS[name];
  const last = s.getLastRow();
  if (last < 2) return [];
  return s.getRange(2, 1, last - 1, cols.length).getDisplayValues()
    .filter(function (r) { return r[0]; })
    .map(function (r) {
      const o = {};
      cols.forEach(function (c, i) { o[c] = r[i]; });
      return o;
    });
}

function findRow(s, id) {
  const last = s.getLastRow();
  if (last < 2) return 0;
  const ids = s.getRange(2, 1, last - 1, 1).getDisplayValues();
  for (let i = 0; i < ids.length; i++) {
    if (ids[i][0] === String(id)) return i + 2;
  }
  return 0;
}

function upsert(name, item) {
  if (!item || !item.id) throw new Error('Missing id.');
  const s = tab(name);
  const cols = TABS[name];
  const row = cols.map(function (c) { return item[c] == null ? '' : String(item[c]); });
  let r = findRow(s, item.id);
  if (!r) {
    r = Math.max(s.getLastRow(), 1) + 1;
    if (r > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
  }
  const range = s.getRange(r, 1, 1, cols.length);
  range.setNumberFormat('@'); // keep dates and TRUE/FALSE as plain text
  range.setValues([row]);
}

function remove(name, id) {
  const s = tab(name);
  const r = findRow(s, id);
  if (r) s.deleteRow(r);
}
