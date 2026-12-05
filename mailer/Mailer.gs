// 2C Mailer: sends a 2C Calculator proposal email from the Gmail account of the person using it.
//
// It is a separate, small Apps Script project on purpose: it runs as the person who opens it, so their email comes
// from their own Gmail, and it can do nothing but send email and talk to the 2C Calculator. It never gets access to
// the 2C spreadsheets or Drive files: the Calculator hands it one prepared email at a time (a one-time key that
// expires after 15 minutes).
//
// Set up once (owner):
//   1. script.google.com → New project, name it "2C Mailer". Paste this file as Code.gs, add an HTML file named
//      MailerPage with MailerPage.html, and replace appsscript.json (Project Settings → show the manifest).
//   2. Put the 2C Calculator web app link (the …/exec address, the one team members use) in APP_URL below.
//   3. Deploy → New deployment → Web app. Execute as: User accessing the web app. Who has access: Anyone with
//      Google account. Copy the …/exec link into the 2C Calculator: Settings → Team → 2C Mailer link.

var APP_URL = 'https://script.google.com/macros/s/AKfycbwayUIlMOZnLgQ7H-FiThryPfalQtvMfg-D3LUywyMduXx1y00i7pXtSf1e4goPojx_/exec';

function doGet(e) {
  var t = HtmlService.createTemplateFromFile('MailerPage');
  t.job = cleanJob_(e && e.parameter && e.parameter.job);
  t.me = String(Session.getActiveUser().getEmail() || '');
  return t.evaluate().setTitle('2C Mailer · send from your Gmail')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function cleanJob_(job) { return String(job || '').replace(/[^a-f0-9]/g, '').slice(0, 64); }

function callApp_(params) {
  var q = Object.keys(params).map(function (k) { return k + '=' + encodeURIComponent(params[k]); }).join('&');
  var res = UrlFetchApp.fetch(APP_URL + '?' + q, { muteHttpExceptions: true, followRedirects: true });
  try { return JSON.parse(res.getContentText()); }
  catch (e) { throw new Error("The 2C Calculator didn't answer (" + res.getResponseCode() + '). Try again in a minute.'); }
}

// Who, to whom and what, before sending
function peekJob(job) {
  job = cleanJob_(job);
  if (job.length !== 64) throw new Error('This link has no email in it. Send the proposal again from the 2C Calculator.');
  var j = callApp_({ mailjob: job, peek: 1 });
  if (!j.ok) throw new Error(j.error || 'This email could not be loaded.');
  j.me = String(Session.getActiveUser().getEmail() || '');
  return j;
}

// Sends it from this person's Gmail and tells the 2C Calculator
function sendJob(job) {
  job = cleanJob_(job);
  var me = String(Session.getActiveUser().getEmail() || '');
  var j = callApp_({ mailjob: job, as: me });
  if (!j.ok) throw new Error(j.error || 'This email could not be loaded.');
  var m = j.mail;
  var blob = function (a) { return Utilities.newBlob(Utilities.base64Decode(a.b64), a.mimeType, a.name); };
  var msg = { to: m.to, subject: m.subject, body: m.body, htmlBody: m.htmlBody, name: m.name,
              attachments: (m.attachments || []).map(blob) };
  if (m.cc) msg.cc = m.cc;
  if (m.inline) { msg.inlineImages = {}; Object.keys(m.inline).forEach(function (k) { msg.inlineImages[k] = blob(m.inline[k]); }); }
  try {
    MailApp.sendEmail(msg);
  } catch (e) {
    report_({ mailjob_done: job, error: String(e.message || e) });
    throw new Error("Gmail didn't send it: " + (e.message || e));
  }
  if (!report_({ mailjob_done: job, from: me })) {
    return { from: me, to: m.to, warning: 'Sent, but the 2C Calculator could not be told. Mark the proposal as Sent there.' };
  }
  return { from: me, to: m.to };
}

function report_(params) {
  for (var i = 0; i < 3; i++) {
    try { var r = callApp_(params); if (r && r.ok) return true; } catch (e) { /* try again */ }
    Utilities.sleep(800 * (i + 1));
  }
  return false;
}
