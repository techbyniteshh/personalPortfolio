/**
 * ============================================================================
 * TechByNiteshh Portfolio CMS — Google Apps Script (Code.gs)
 * ============================================================================
 *
 * SETUP INSTRUCTIONS:
 * 1. Create a new Google Sheet (https://sheets.new).
 * 2. Open Extensions -> Apps Script.
 * 3. Paste this entire Code.gs file into the editor and save.
 * 4. (Optional Security) Go to Project Settings -> Script Properties -> Add:
 *    Key: ADMIN_SECRET   |   Value: <your-secret-token>
 * 5. Click Deploy -> New deployment -> Web app:
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL (https://script.google.com/macros/s/.../exec)
 *    and paste it into your Admin Panel (/admin -> Google Sheets Sync)
 *    or set GOOGLE_SHEETS_WEBAPP_URL in your .env file.
 * ============================================================================
 */

const SHEET_NAME = 'CMS_Store';
const VALID_SECTIONS = [
  'profile',
  'donation',
  'contact',
  'skillCategories',
  'certificates',
  'projects',
  'education',
  'achievements',
  'articles',
];

function getOrCreateSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(['Section', 'PayloadJSON', 'UpdatedAt']);
    sheet.setFrozenRows(1);
    sheet.getRange('A1:C1').setFontWeight('bold');
  }
  return sheet;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function verifySecret_(providedSecret) {
  const configuredSecret = PropertiesService.getScriptProperties().getProperty('ADMIN_SECRET');
  if (!configuredSecret) return true; // If no Script Property set, allow requests
  return providedSecret === configuredSecret;
}

function readAllSections_() {
  const sheet = getOrCreateSheet_();
  const lastRow = sheet.getLastRow();
  const data = {};
  let latestUpdate = null;

  if (lastRow <= 1) {
    return { sections: data, updatedAt: latestUpdate };
  }

  const rows = sheet.getRange(2, 1, lastRow - 1, 3).getValues();
  for (var i = 0; i < rows.length; i++) {
    var section = String(rows[i][0] || '').trim();
    var rawJson = String(rows[i][1] || '').trim();
    var updatedAt = rows[i][2] ? String(rows[i][2]) : null;
    if (section && rawJson) {
      try {
        data[section] = JSON.parse(rawJson);
        if (updatedAt && (!latestUpdate || updatedAt > latestUpdate)) {
          latestUpdate = updatedAt;
        }
      } catch (err) {
        // Skip malformed row
      }
    }
  }
  return { sections: data, updatedAt: latestUpdate };
}

function upsertSection_(sheet, section, payload, timestamp) {
  const lastRow = sheet.getLastRow();
  const jsonStr = JSON.stringify(payload);
  if (lastRow > 1) {
    const keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i][0]).trim() === section) {
        sheet.getRange(i + 2, 2, 1, 2).setValues([[jsonStr, timestamp]]);
        return;
      }
    }
  }
  sheet.appendRow([section, jsonStr, timestamp]);
}

function doGet(e) {
  try {
    var action = (e && e.parameter && e.parameter.action) || 'getAll';
    if (action === 'ping') {
      return jsonResponse_({ success: true, status: 'online', sheet: SHEET_NAME });
    }
    var result = readAllSections_();
    return jsonResponse_({
      success: true,
      data: result.sections,
      updatedAt: result.updatedAt,
    });
  } catch (err) {
    return jsonResponse_({ success: false, error: String(err) });
  }
}

function doPost(e) {
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!verifySecret_(body.secret)) {
      return jsonResponse_({ success: false, error: 'UNAUTHORIZED_SECRET' });
    }

    var sheet = getOrCreateSheet_();
    var timestamp = new Date().toISOString();

    if (body.action === 'saveAll' && body.data && typeof body.data === 'object') {
      for (var i = 0; i < VALID_SECTIONS.length; i++) {
        var sec = VALID_SECTIONS[i];
        if (body.data[sec] !== undefined) {
          upsertSection_(sheet, sec, body.data[sec], timestamp);
        }
      }
      return jsonResponse_({ success: true, updatedAt: timestamp });
    }

    if (body.action === 'updateSection' && body.section && body.data !== undefined) {
      if (VALID_SECTIONS.indexOf(body.section) === -1) {
        return jsonResponse_({ success: false, error: 'INVALID_SECTION' });
      }
      upsertSection_(sheet, body.section, body.data, timestamp);
      return jsonResponse_({ success: true, section: body.section, updatedAt: timestamp });
    }

    return jsonResponse_({ success: false, error: 'INVALID_ACTION' });
  } catch (err) {
    return jsonResponse_({ success: false, error: String(err) });
  }
}
