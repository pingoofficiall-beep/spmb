// Tempel di script.google.com (login dengan akun Gmail sekolah). Ganti TOKEN dengan kata acak panjang.
const TOKEN = "GANTI-DENGAN-KATA-ACAK-PANJANG";

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return hasil({ ok: false, error: "Token salah" });
    MailApp.sendEmail({ to: d.to, subject: d.subject, htmlBody: d.html, name: d.name });
    return hasil({ ok: true });
  } catch (err) {
    return hasil({ ok: false, error: String(err) });
  }
}

function hasil(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Jalankan sekali dari editor (tombol Run) untuk memberi izin kirim email
function tes() {
  MailApp.sendEmail(Session.getActiveUser().getEmail(), "Tes SPMB", "Kalau email ini masuk, izin sudah benar.");
}
