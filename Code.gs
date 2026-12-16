/**
 * Sharda University School Connect - Google Apps Script backend
 *
 * SETUP:
 * 1. Create a Google Sheet and copy its ID from the URL.
 * 2. In Extensions > Apps Script, paste this entire file.
 * 3. Replace SPREADSHEET_ID below with your Sheet ID.
 * 4. Deploy > New deployment > Web app:
 *      Execute as: Me
 *      Who has access: Anyone
 * 5. Copy the Web app URL ending in /exec into app.js.
 */

const SPREADSHEET_ID = "PASTE_YOUR_GOOGLE_SHEET_ID_HERE";
const SHEET_NAME = "Assessment Requests";
const HEADERS = [
  "Submission ID",
  "Submitted At",
  "Coordinator Name",
  "School Name",
  "Contact Number",
  "Preferred Assessment Date",
  "Expected Students",
  "Additional Note",
  "Consent",
  "Source",
  "Status"
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    if (!SPREADSHEET_ID || SPREADSHEET_ID.indexOf("PASTE_") === 0) {
      throw new Error("Spreadsheet ID has not been configured.");
    }

    const data = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    const coordinator = clean(data.coordinator, 100);
    const school = clean(data.school, 160);
    const phone = clean(data.phone, 10);
    const preferredDate = clean(data.preferredDate, 10);
    const students = clean(data.students, 6);
    const notes = clean(data.notes, 500);

    if (!coordinator || !school || !/^[6-9]\d{9}$/.test(phone) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(preferredDate) || data.consent !== true) {
      throw new Error("Required fields are missing or invalid.");
    }

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length)
        .setBackground("#102c49").setFontColor("#ffffff").setFontWeight("bold");
      sheet.autoResizeColumns(1, HEADERS.length);
    }

    const id = "SU-" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyyMMdd-HHmmss") +
      "-" + Math.floor(100 + Math.random() * 900);
    sheet.appendRow([
      id,
      new Date(),
      safeCell(coordinator),
      safeCell(school),
      "'" + phone,
      preferredDate,
      students ? Number(students) : "",
      safeCell(notes),
      "Yes",
      clean(data.source || "School Connect Portal", 100),
      "Pending"
    ]);

    return jsonOutput({ ok: true, id: id });
  } catch (err) {
    console.error(err);
    return jsonOutput({ ok: false, error: String(err.message || err) });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function doGet() {
  return jsonOutput({
    service: "Sharda University School Connect",
    status: "active",
    message: "Registration endpoint is ready. Submit the form from the portal."
  });
}

function clean(value, maxLength) {
  return String(value == null ? "" : value).trim().replace(/[<>]/g, "").slice(0, maxLength);
}

// Prevent spreadsheet formula injection for free-text fields.
function safeCell(value) {
  const text = String(value || "");
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function jsonOutput(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
