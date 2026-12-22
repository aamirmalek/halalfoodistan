// Halal Foodistan – video brief backend (Google Sheets + Gmail)
// Script properties: SHEET_ID (required), EMAIL_TO (optional)

const COLUMNS = [
  ['Submitted At', 'submittedAt'],
  ['Business Name', 'businessName'],
  ['Business Type', 'businessType'],
  ['Location', 'location'],
  ['Instagram', 'instagram'],
  ['Show Off', 'highlights'],
  ['Star Item', 'signatureItem'],
  ['Why Customers Love Them', 'whyLove'],
  ['Goal', 'goal'],
  ['Video Style', 'vibe'],
  ['Services', 'services'],
  ['Timeline', 'timeline'],
  ['Contact Name', 'contactName'],
  ['Phone', 'phone'],
  ['Email', 'email'],
  ['Preferred Contact', 'contactMethod'],
  ['Notes', 'notes'],
  ['Lead Score', 'leadScore'],
  ['Package', 'recommendation'],
  ['Video Idea', 'videoIdea'],
  ['Source', 'source'],
];

function val(payload, key) {
  const v = payload[key];
  if (Array.isArray(v)) return v.join(', ');
  return v === undefined || v === null ? '' : String(v);
}

function doPost(e) {
  try {
    const payload = typeof e.postData.contents === 'string' ? JSON.parse(e.postData.contents) : {};
    if (!payload.submittedAt) payload.submittedAt = new Date().toISOString();
    getSheet().appendRow(COLUMNS.map(([, key]) => val(payload, key)));
    sendEmail(payload);
    return json({ ok: true, message: 'Brief saved' });
  } catch (error) {
    return json({ ok: false, error: error.toString() });
  }
}

function doGet() {
  return ContentService.createTextOutput('Halal Foodistan Apps Script is running.');
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function getSheet() {
  const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!spreadsheetId) {
    throw new Error('Add your Google Sheet ID as a script property named SHEET_ID.');
  }
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  let sheet = spreadsheet.getSheetByName('Briefs');
  if (!sheet) sheet = spreadsheet.insertSheet('Briefs');
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS.map(([label]) => label));
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sendEmail(payload) {
  const recipient = PropertiesService.getScriptProperties().getProperty('EMAIL_TO') || 'info@halalfoodistan.com';
  if (recipient.toLowerCase() === 'none') return;
  const subject = `New Video Brief - ${payload.businessName || 'Unknown Business'}`;
  const body = ['New video brief from the Halal Foodistan website.', '']
    .concat(COLUMNS.map(([label, key]) => `${label}: ${val(payload, key)}`))
    .join('\n');
  MailApp.sendEmail(recipient, subject, body);
}
