/**
 * Udara & Tharindu — RSVP + Wishes → Google Sheets
 *
 * Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1tZMHUEI6u0S3iIAMLXV8mOxEH75uNyY01Lx0a1pw-gk/edit
 *
 * Setup (once):
 *   1. Open the spreadsheet → Extensions → Apps Script. Replace everything in Code.gs with this file.
 *   2. Select the function "setup" in the toolbar and click Run. Approve the permissions.
 *      This creates the "RSVP" and "Wishes" tabs with headers and sets the time zone to Sri Lanka.
 *   3. Deploy → New deployment → type "Web app".
 *        Execute as:      Me
 *        Who has access:  Anyone
 *      Copy the Web app URL (ends with /exec).
 *   4. Put that URL in VITE_GOOGLE_SCRIPT_URL (local .env and Vercel → Settings → Environment Variables),
 *      then redeploy the website.
 *
 * After editing this script later: Deploy → Manage deployments → edit (pencil) → Version: "New version" → Deploy.
 * (Keeps the same /exec URL.)
 */

const SPREADSHEET_ID = "1tZMHUEI6u0S3iIAMLXV8mOxEH75uNyY01Lx0a1pw-gk";
const TIME_ZONE = "Asia/Colombo";

const SHEETS = {
  rsvp: {
    name: "RSVP",
    headers: ["Timestamp", "Name(s)", "Area / City", "Attendance", "Guests", "Invited As"],
    widths: [170, 220, 180, 110, 70, 220],
  },
  wish: {
    name: "Wishes",
    headers: ["Timestamp", "Name", "Message", "Invited As"],
    widths: [170, 200, 480, 220],
  },
};

const MAX_LEN = { name: 120, place: 120, message: 1500, invitedAs: 150 };

/* ------------------------------------------------------------------ */
/* Entry points                                                        */
/* ------------------------------------------------------------------ */

function doPost(e) {
  return handleRequest_(e);
}

function doGet(e) {
  // Visiting the /exec URL in a browser shows this — handy to confirm the deployment works.
  if (!e || !e.parameter || !e.parameter.action) {
    return jsonResponse_({ ok: true, message: "Udara & Tharindu RSVP service is running" });
  }
  return handleRequest_(e);
}

/** Run once from the Apps Script editor to create tabs, headers and time zone. */
function setup() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  ss.setSpreadsheetTimeZone(TIME_ZONE);
  getSheet_("rsvp");
  getSheet_("wish");
  Logger.log("Setup complete: tabs '%s' and '%s' are ready.", SHEETS.rsvp.name, SHEETS.wish.name);
}

/* ------------------------------------------------------------------ */
/* Request handling                                                    */
/* ------------------------------------------------------------------ */

function handleRequest_(e) {
  const lock = LockService.getScriptLock();
  try {
    const params = parseParams_(e);
    const action = String(params.action || "").trim().toLowerCase();

    if (action !== "rsvp" && action !== "wish") {
      return jsonResponse_({ ok: false, message: "Invalid action" });
    }

    lock.waitLock(20000); // serialize writes so simultaneous submissions never collide

    const result = action === "rsvp" ? saveRsvp_(params) : saveWish_(params);
    return jsonResponse_(result);
  } catch (error) {
    console.error(error);
    return jsonResponse_({ ok: false, message: (error && error.message) || "Unexpected error" });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function saveRsvp_(p) {
  const name = clean_(p.name, MAX_LEN.name);
  const place = clean_(p.place, MAX_LEN.place);
  const invitedAs = clean_(p.invitedAs, MAX_LEN.invitedAs);
  const attending = String(p.attending || "").trim().toLowerCase() !== "no";

  if (!name) return { ok: false, message: "Name is required" };

  let guests = parseInt(p.guests, 10);
  if (!attending) guests = 0;
  else if (!(guests >= 1 && guests <= 20)) guests = 1;

  getSheet_("rsvp").appendRow([
    new Date(),
    name,
    place,
    attending ? "Attending" : "Declined",
    guests,
    invitedAs,
  ]);

  return { ok: true, message: "RSVP saved" };
}

function saveWish_(p) {
  const name = clean_(p.name, MAX_LEN.name);
  const message = clean_(p.message, MAX_LEN.message);
  const invitedAs = clean_(p.invitedAs, MAX_LEN.invitedAs);

  if (!name || !message) return { ok: false, message: "Name and message are required" };

  getSheet_("wish").appendRow([new Date(), name, message, invitedAs]);

  return { ok: true, message: "Wish saved" };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Gets a tab, creating and formatting it (headers, widths, frozen row) if missing or empty. */
function getSheet_(key) {
  const cfg = SHEETS[key];
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(cfg.name);
  if (!sheet) sheet = ss.insertSheet(cfg.name);

  if (sheet.getLastRow() === 0) {
    const header = sheet.getRange(1, 1, 1, cfg.headers.length);
    header
      .setValues([cfg.headers])
      .setFontWeight("bold")
      .setFontColor("#5e3c3a")
      .setBackground("#f5e1dc")
      .setVerticalAlignment("middle");
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 32);
    cfg.widths.forEach(function (w, i) { sheet.setColumnWidth(i + 1, w); });
    sheet.getRange("A2:A").setNumberFormat("dd MMM yyyy, hh:mm AM/PM");
    if (key === "wish") sheet.getRange("C2:C").setWrap(true);
  }
  return sheet;
}

/**
 * Trims, limits length, and neutralises spreadsheet formulas
 * (a value starting with = + - @ would otherwise run as a formula).
 */
function clean_(value, maxLen) {
  let s = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  if (s.length > maxLen) s = s.slice(0, maxLen);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function parseParams_(e) {
  const params = Object.assign({}, (e && e.parameter) || {});
  const contents = e && e.postData && e.postData.contents ? String(e.postData.contents).trim() : "";
  if (!contents) return params;

  if (contents.charAt(0) === "{") {
    try { return Object.assign(params, JSON.parse(contents)); } catch (_) { return params; }
  }
  return Object.assign(params, parseFormEncoded_(contents));
}

function parseFormEncoded_(raw) {
  const result = {};
  String(raw || "").split("&").forEach(function (pair) {
    if (!pair) return;
    const parts = pair.split("=");
    const key = safeDecode_(parts[0] || "");
    if (key) result[key] = safeDecode_(parts.slice(1).join("=") || "");
  });
  return result;
}

function safeDecode_(s) {
  try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch (_) { return s; }
}

function jsonResponse_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
