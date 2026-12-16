/* Cleveland Bricks: photo/document uploader for the website form.
   Layout: <FOLDER_NAME> / <yyyy-MM> / <yyyy-MM-dd HHmm - Lead name - file>. Returns a view link.
   Deploy: Apps Script > Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
   Then paste the /exec URL into UPLOAD_ENDPOINT in index.html. Run authorize() once first. */
const FOLDER_NAME = 'Cleveland Bricks - Website Photos';
const MAX_BYTES = 12 * 1024 * 1024;
const TZ = 'America/New_York';
const OK_TYPE = /^(image\/(jpeg|png|webp|heic|heif|gif)|application\/pdf)$/;

function sub_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}
function root_() {
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}
function clean_(s, n) { return String(s || '').replace(/[^\w.\- ]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doGet() { return json_({ ok: true }); }
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!OK_TYPE.test(d.type)) throw new Error('type');
    const bytes = Utilities.base64Decode(d.data);
    if (bytes.length > MAX_BYTES) throw new Error('size');
    const now = new Date();
    const month = Utilities.formatDate(now, TZ, 'yyyy-MM');
    const stamp = Utilities.formatDate(now, TZ, 'yyyy-MM-dd HHmm');
    const lead = clean_(d.lead, 40) || 'Website lead';
    const file = clean_(d.name, 60) || 'photo';
    const dir = sub_(root_(), month);
    const f = dir.createFile(Utilities.newBlob(bytes, d.type, stamp + ' - ' + lead + ' - ' + file));
    f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return json_({ ok: true, url: f.getUrl() });
  } catch (err) {
    return json_({ ok: false });
  }
}
function authorize() { root_(); }
