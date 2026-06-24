/**
 * SIMSALACLEAN — Google Apps Script
 * ===================================
 * Paste this entire file into your Google Apps Script editor,
 * then deploy it as a Web App. Follow the steps below.
 *
 * SETUP STEPS:
 * ─────────────────────────────────────────────────────────────
 * 1. Open Google Sheets → create a new sheet (or use existing)
 *    Add these headers in Row 1:
 *      A1: Timestamp  |  B1: Name  |  C1: Instagram
 *
 * 2. Go to: Extensions → Apps Script
 *
 * 3. Delete any existing code, then paste THIS entire file.
 *
 * 4. Click "Save" (floppy disk icon), give it a name.
 *
 * 5. Click "Deploy" → "New deployment"
 *    - Type: Web App
 *    - Execute as: Me
 *    - Who has access: Anyone
 *    Click "Deploy" and authorize when prompted.
 *
 * 6. Copy the "Web App URL" shown after deployment.
 *
 * 7. Open main.js in your landing page folder and replace:
 *      var GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
 *    with:
 *      var GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/...YOUR_ID.../exec';
 *
 * That's it! Every form submission will now appear as a new row
 * in your Google Sheet in real time.
 * ─────────────────────────────────────────────────────────────
 */

// ── IMPORTANT: Change this to your actual Google Sheet ID ──────
// Find it in the Sheet URL:
// https://docs.google.com/spreadsheets/d/SHEET_ID_IS_HERE/edit
var SHEET_ID = 'YOUR_GOOGLE_SHEET_ID_HERE';

// Sheet tab name (default is "Sheet1" — change if yours is different)
var SHEET_TAB = 'Sheet1';

/**
 * Handles GET requests from the landing page form.
 * Params: ?name=...&instagram=...&timestamp=...
 */
function doGet(e) {
  try {
    var params = e.parameter;

    var name      = params.name      || '';
    var instagram = params.instagram || '';
    var timestamp = params.timestamp || new Date().toISOString();

    // Basic sanitization — strip HTML-like characters
    name      = name.replace(/<[^>]*>/g, '').trim();
    instagram = instagram.replace(/<[^>]*>/g, '').replace(/^@+/, '').trim();

    if (!name || !instagram) {
      return jsonResponse({ status: 'error', message: 'Missing required fields.' });
    }

    var sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_TAB);
    sheet.appendRow([timestamp, name, '@' + instagram]);

    return jsonResponse({ status: 'success', message: 'Lead saved.' });

  } catch (err) {
    return jsonResponse({ status: 'error', message: err.message });
  }
}

/** Returns a JSON ContentService response with CORS header. */
function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
