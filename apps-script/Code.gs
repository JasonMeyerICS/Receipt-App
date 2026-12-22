/**
 * Work Receipts – auto-send helper.
 *
 * Lets the Work Receipts app email your weekly PDF from your own Gmail
 * account, with the PDF attached and you CC'd if you choose.
 * Setup steps: AUTO-SEND-SETUP.md in the Receipt-App repository.
 *
 * 1. Replace the text in SECRET_KEY below with the secret key shown in the
 *    app (Report settings → Automatic sending → Copy).
 * 2. Deploy → New deployment → Web app → Execute as: Me,
 *    Who has access: Anyone. Copy the Web app URL into the app.
 */
const SECRET_KEY = 'PASTE-THE-KEY-FROM-THE-APP-HERE';

function doPost(e) {
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!keyIsSet()) return reply({ok: false, error: 'The secret key in the Google script has not been filled in yet.'});
    if (d.key !== SECRET_KEY) return reply({ok: false, error: 'Wrong secret key. The key in the app must match the one in the Google script.'});
    if (!isEmail(d.to)) return reply({ok: false, error: "Missing or invalid manager's email."});

    const options = {name: String(d.name || 'Work Receipts').slice(0, 80)};
    if (d.cc) {
      if (!isEmail(d.cc)) return reply({ok: false, error: 'The CC email address is invalid.'});
      options.cc = d.cc;
    }
    if (d.pdf) {
      const filename = String(d.filename || 'Receipts.pdf').replace(/[^\w .()-]/g, '').slice(0, 120) || 'Receipts.pdf';
      options.attachments = [Utilities.newBlob(Utilities.base64Decode(d.pdf), 'application/pdf', filename)];
    }
    MailApp.sendEmail(d.to, String(d.subject || 'Expense receipts').slice(0, 200), String(d.body || '').slice(0, 20000), options);
    return reply({ok: true, remainingToday: MailApp.getRemainingDailyQuota()});
  } catch (err) {
    return reply({ok: false, error: String((err && err.message) || err)});
  }
}

/* Opening the Web app URL in a browser shows whether the script is ready. */
function doGet() {
  return reply({ok: true, app: 'Work Receipts auto-send', keySet: keyIsSet()});
}

/* Run this once from the editor (Run ▸ authorize) to grant permission to send email. */
function authorize() {
  Logger.log('Emails you can still send today: ' + MailApp.getRemainingDailyQuota());
}

function keyIsSet() { return SECRET_KEY && SECRET_KEY.indexOf('PASTE-') !== 0 && SECRET_KEY.length >= 12; }
function isEmail(v) { return typeof v === 'string' && /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(v.trim()); }
function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
