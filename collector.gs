// Runs inside your Google Sheet (Extensions > Apps Script). It saves each
// answer from the feedback page as a row and emails you a copy.
const COLUMNS = ["Date", "Reason", "Details", "Install again?", "Email", "Version", "ID"];
const EMAIL_ME = true;

function doPost(e) {
  let input;
  try {
    input = JSON.parse(e.postData.contents);
  } catch (error) {
    return reply(false);
  }
  if (!input || typeof input !== "object") return reply(false);
  if (input.website) return reply(true); // hidden field that only bots fill in

  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");
  const reason = text(input.reason, 100), id = text(input.id, 40);
  if (!reason || !id) return reply(false);
  const answers = [reason, text(input.detail, 1500), text(input.again, 40), text(input.email, 200), text(input.version, 30), id];

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = responses();
    const seen = sheet.getRange(1, COLUMNS.length, sheet.getLastRow(), 1).createTextFinder(id).matchEntireCell(true).findNext();
    if (seen) return reply(true);
    // Text format keeps an answer such as "=1+1" from running as a formula.
    const row = sheet.getLastRow() + 1;
    if (row > sheet.getMaxRows()) sheet.insertRowAfter(sheet.getMaxRows());
    sheet.getRange(row, 2, 1, answers.length).setNumberFormat("@").setValues([answers]);
    sheet.getRange(row, 1).setValue(new Date());
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  if (EMAIL_ME) {
    try {
      MailApp.sendEmail(
        Session.getEffectiveUser().getEmail(),
        "Who Asked uninstall: " + reason,
        COLUMNS.slice(1, 6).map((name, i) => name + ": " + (answers[i] || "-")).join("\n"),
      );
    } catch (error) {
      console.warn("Saved, but the email failed: " + error.message); // for example, the daily limit
    }
  }
  return reply(true);
}

function responses() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName("Responses");
  if (!sheet) {
    sheet = book.insertSheet("Responses", 0);
    sheet.appendRow(COLUMNS);
    sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Run this once from the editor. It asks for permission and adds a test row.
function test() {
  const body = { reason: "Test", detail: "If you can read this, it works.", id: Utilities.getUuid() };
  console.log(doPost({ postData: { contents: JSON.stringify(body) } }).getContent());
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON);
}
