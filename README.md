# Cleveland Bricks Construction site

Static single-page website for the construction business of Cleveland Bricks.
Plain HTML, CSS and vanilla JavaScript. No framework, no build step.

Preview: https://cb-construction-preview.vercel.app/

## Structure
- `index.html`: the whole page (markup, styles and scripts)
- `img/`: photos used by the page (WebP/JPG)
- `google-scripts/`: Google Apps Script code behind the form (lead alert email, photo upload)
- `docs/2-GOOGLE-ADMIN.md`: Google-side setup notes (accounts, permissions, what must move)

## Run locally
```
python3 -m http.server 8000
```
Then open http://localhost:8000/

## Before going live
1. Remove `<meta name="robots" content="noindex">` in `index.html` (the preview is hidden from search on purpose).
2. Set the `og:image` to an absolute URL on the final domain.
3. Point the form (Google Form `formResponse` URL) and `UPLOAD_ENDPOINT` to Cleveland Bricks' own Google account (they run on a test account today).
4. Set the alert recipient (`NOTIFY` in `sheet-lead-alert.gs`).

## Form flow
Site form -> Google Form -> Google Sheet -> Apps Script emails the alert and tidies the row. Photos go to Google Drive through the uploader script.
