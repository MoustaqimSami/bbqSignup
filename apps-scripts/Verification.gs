var EXPECTED = "itsasecret"; // must match SHEET_VERIFY_SECRET in Render
var SHEET_NAME = "BBQ Signup";

// Verify ticket & mark as USED
function doGet(e) {
  try {
    var secret = e.parameter.secret;
    var code   = e.parameter.code;
    var action = e.parameter.action;

    if (action !== "verify" || secret !== EXPECTED || !code) {
      return json({ valid: false, reason: "unauthorized" });
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    var values = sheet.getDataRange().getValues();

    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      var ticketCode = row[5];
      var status = row[6];

      if (ticketCode === code) {
        if (status === "PAID") {
          sheet.getRange(i+1, 6).setValue("USED");
          return json({ valid: true, name: row[0], email: row[1] });
        } else if (status === "USED") {
          return json({ valid: false, reason: "Ticket already used" });
        } else {
          return json({ valid: false, reason: "Ticket not paid" });
        }
      }
    }
    return json({ valid: false, reason: "Ticket not found" });
  } catch (err) {
    return json({ valid: false, reason: String(err) });
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
