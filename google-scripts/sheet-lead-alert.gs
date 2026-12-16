/* Cleveland Bricks: lead alert. Lives in the Sheet "Cleveland Bricks - Website Leads" (Extensions > Apps Script).
   The Google Form answers land in this Sheet; the form-submit trigger runs onLeadSubmit.
   DO NOT RUN setup(): it was the one-time creator of the Form and would make a duplicate Form. Kept for reference only. */
const NOTIFY = 'test-recipient@example.com'; // TEST address. Go-live: the Cleveland Bricks lead address (or a shared leads@ alias)
const FIELDS = ['Full name', 'Phone', 'Email', 'Type of work', 'Address', 'Details'];

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const form = FormApp.create('Cleveland Bricks - Book a site visit');
  form.setDescription('Website request for a site visit.');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  try { form.setRequireLogin(false); } catch (err) { Logger.log('setRequireLogin failed: ' + err); }
  FIELDS.forEach(function (t) {
    if (t === 'Details') form.addParagraphTextItem().setTitle(t);
    else form.addTextItem().setTitle(t).setRequired(t !== 'Address');
  });
  form.setConfirmationMessage('Thank you. We will call you to set up your site visit.');
  ScriptApp.newTrigger('onLeadSubmit').forForm(form).onFormSubmit().create();
  Logger.log('PUBLISHED=' + form.getPublishedUrl());
}

function onLeadSubmit(e) {
  const ts = e.response.getTimestamp();
  const rows = e.response.getItemResponses().map(function (x) { return [x.getItem().getTitle(), String(x.getResponse() || '')]; });
  let links = [];
  const clean = rows.map(function (r) {
    if (r[0] !== 'Details') return r;
    const m = r[1].match(/https:\/\/drive\.google\.com\/[^\s]+/g);
    if (m) links = m;
    return [r[0], r[1].replace(/\n*Photos:\n[\s\S]*?(?=\n\n\(Could not upload|$)/, '').trim()];
  });
  const body = clean.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') +
    (links.length ? '\n\nPhotos (' + links.length + '):\n' + links.map(function (u, i) { return 'Photo ' + (i + 1) + ': ' + u; }).join('\n') : '') +
    '\n\nSheet: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl();
  MailApp.sendEmail(NOTIFY, 'CBC Lead: New website lead', body);
  if (links.length) { try { tidyRow_(ts, clean, links); } catch (err) { Logger.log('tidyRow_ failed: ' + err); } }
}

/* Puts photo links into their own column H ("Photos") as short clickable links, and keeps Details clean. */
function tidyRow_(ts, clean, links) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Form Responses 1');
  for (let tries = 0; tries < 6; tries++) {
    const last = sh.getLastRow();
    for (let r = last; r >= Math.max(2, last - 10); r--) {
      const v = sh.getRange(r, 1).getValue();
      if (v instanceof Date && Math.abs(v.getTime() - ts.getTime()) < 3000) {
        const hdr = sh.getRange(1, 8);
        if (!hdr.getValue()) hdr.setValue('Photos');
        const text = links.map(function (u, i) { return 'Photo ' + (i + 1); }).join('\n');
        let b = SpreadsheetApp.newRichTextValue().setText(text), pos = 0;
        links.forEach(function (u, i) { const n = ('Photo ' + (i + 1)).length; b = b.setLinkUrl(pos, pos + n, u); pos += n + 1; });
        sh.getRange(r, 8).setRichTextValue(b.build());
        const det = clean.filter(function (c) { return c[0] === 'Details'; })[0];
        if (det) sh.getRange(r, 7).setValue(det[1]);
        return;
      }
    }
    Utilities.sleep(1500);
  }
}

/* ADDED FOR HANDOVER (untested draft): after the Sheet/Form move to a new owner, the new owner runs this once
   to attach the submit trigger to the EXISTING Form (triggers do not transfer with ownership). */
function installTrigger() {
  const form = FormApp.openByUrl(SpreadsheetApp.getActiveSpreadsheet().getFormUrl());
  const has = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'onLeadSubmit'; });
  if (!has) ScriptApp.newTrigger('onLeadSubmit').forForm(form).onFormSubmit().create();
  Logger.log('trigger present: ' + ScriptApp.getProjectTriggers().length);
}
