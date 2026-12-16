# Cleveland Bricks website: Google admin handover

**Summary:** the website lead form saves to a Google Sheet and emails an alert. It runs on Google Forms, Sheets, Drive and Apps Script. Today it works in test. Moving it to production needs a few admin decisions and settings. This page says who does what.

## 1. How it works
```
Website form ──> Google Form ──> Google Sheet (one row per lead) ──> Apps Script trigger ──> alert email
Photos ──> Apps Script web app ("uploader") ──> Drive folder, one subfolder per month ──> links in the Sheet + email
```
Public visitors are not signed in. Nothing is read back to them. Data stored: name, phone, email, address, job details, photos.

## 2. Where things are today
| Item | Account today | Final home (decision A) |
|---|---|---|
| Sheet "Cleveland Bricks - Website Leads" + Form + alert script | the Rebiz account (temporary) | final account |
| Photo uploader (web app) + Drive folder "Cleveland Bricks - Website Photos" | a test Google account (TEST ONLY) | same final account |
| Alert recipient `NOTIFY` | a test address | decision C |
Code is in `google-scripts/` (`sheet-lead-alert.gs`, `photo-uploader.gs`).

## 3. Decisions for the admin and owner
| # | Decision | Recommendation |
|---|---|---|
| A | Which account owns everything | A dedicated company account (for example a Cleveland Bricks or Rebiz shared account), not one employee. If that person leaves or is suspended, the trigger and the uploader stop. |
| B | Allow external sharing and "Anyone" web apps for that account/org unit | Needed. Today Rebiz offers only "Only myself" and "Within Rebiz" for web apps, so the uploader cannot run there. |
| C | Who gets the alert | the Cleveland Bricks lead address, optionally also a shared `leads@` alias |
| D | How long to keep leads and photos | Owner decides, for example delete photos after 12 months (personal data) |

## 4. Admin tasks
Console paths are from memory and unverified, menus change.
1. **Apps Script ON** for the final account's org unit (Admin console > Apps > Additional Google services > Apps Script).
2. **Allow "Anyone" web-app deployment.** Most likely controlled by Drive sharing settings: Apps > Google Workspace > Drive and Docs > Sharing settings (allow sharing outside the organization; allow "anyone with the link" for that org unit).
3. Create or pick the final account and give the website owner access to its Drive.
4. **Move the lead path:** open the Sheet, Share > transfer ownership to the final account (the bound script and the Form move with the Sheet if the Form is also transferred; check both). The existing Form must stay the same one (the website has its address). Do not create a new Form.
5. In the Sheet: Extensions > Apps Script. New owner runs `installTrigger()` once and authorizes (triggers do not move with ownership). **Never run `setup()`.**
6. Set `NOTIFY` to the decision-C address.
7. **Redeploy the uploader** in the final account: new Apps Script project, paste `photo-uploader.gs`, run `authorize()`, then Deploy > New deployment > Web app > Execute as **Me**, Who has access **Anyone**. Send the `/exec` URL to the website owner (needed in `index.html`).
8. Share the Sheet and the photo folder with the Cleveland Bricks contact (view or edit, decision of owner).
9. Optional: Gmail label and filter "CBC Leads" for subject "CBC Lead" in the recipient mailbox.

## 5. Test after setup
1. Submit a test lead on the live site with 2 photos.
2. Sheet shows a new row; column H "Photos" has two short links that open.
3. Alert email arrives at the decision-C address (check spam once).
4. Drive: `Cleveland Bricks - Website Photos / <yyyy-MM> /` holds both files named after the lead.
5. Delete the test row and files. Report back: uploader URL and "tested".

## 6. Known risks (ongoing)
- The uploader is public. Anyone can post files to it. It accepts only images/PDF up to 12 MB, but it has no rate limit. Watch Drive storage and the folder for junk.
- Apps Script email quota applies (Workspace is higher than personal Gmail). A normal lead volume is far below it.
- If the trigger owner's password or authorization changes, alerts can stop silently. Check once a month that a test lead still arrives.
- Three early test alerts never arrived and the cause is unknown. Later ones did. Keep watching after go-live.

## 7. Who is responsible for what
| Who | Owns |
|---|---|
| Google admin | Settings and sharing rules, the final account, transfer, trigger, uploader deployment, monitoring the folder and quota |
| Website owner (Sarwath) | Page content, final URLs inside `index.html`, test lead, launch approval |
| Ibrahim (Cleveland Bricks) | Receives and answers leads |
