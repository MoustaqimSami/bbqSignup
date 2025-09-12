function doPost(e) {
  try {
    var params = JSON.parse(e.postData.contents);

    // simple shared-secret check
    var EXPECTED = "itsasecret"; // replace with a long random string
    if (params.secret !== EXPECTED) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, err: "unauthorized" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    sheet.appendRow([
      params.name,
      params.email,
      params.invitedBy,
      params.tickets,
      new Date(),
      params.ticketCode,
      params.status
    ]);

    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, err: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
