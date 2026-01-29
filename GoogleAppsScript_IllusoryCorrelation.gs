// Google Apps Script - Paste this into Google Apps Script Editor

function doPost(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = JSON.parse(e.postData.contents);
  
  // If first time, add headers
  if (sheet.getLastRow() === 0) {
    sheet.appendRow([
      'Timestamp',
      'Perceived Group A (%)',
      'Perceived Group B (%)',
      'Rating Group A (1-10)',
      'Rating Group B (1-10)'
    ]);
  }
  
  // Add the data
  sheet.appendRow([
    data.timestamp,
    data.perceivedA,
    data.perceivedB,
    data.ratingA,
    data.ratingB
  ]);
  
  return ContentService.createTextOutput('Success');
}

function doGet(e) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();
  
  // Skip header row
  const headers = data[0];
  const rows = data.slice(1);
  
  // Convert to JSON
  const results = rows.map(row => ({
    timestamp: row[0],
    perceivedA: Number(row[1]),
    perceivedB: Number(row[2]),
    ratingA: Number(row[3]),
    ratingB: Number(row[4])
  }));
  
  return ContentService
    .createTextOutput(JSON.stringify(results))
    .setMimeType(ContentService.MimeType.JSON);
}
