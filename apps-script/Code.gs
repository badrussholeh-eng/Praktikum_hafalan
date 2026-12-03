/**
 * Backend Praktikum Statistika - Uji Korelasi
 * Menerima POST dari React, menyimpan ke Google Sheets.
 *
 * Pasang script ini dari: Google Sheets > Extensions (Ekstensi) > Apps Script
 */

const SHEET_NAME = 'Data'; // nama tab; dibuat otomatis jika belum ada
const HEADERS = [
  'Timestamp',
  'Nama Lengkap',
  'Rata-rata Waktu Ziyadah (Menit/Hari) [X]',
  'Total Halaman Lancar (Halaman/Minggu) [Y]',
];

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  // Buat header otomatis jika sheet masih kosong
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet
      .getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#D1FAE5');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, HEADERS.length);
  }
  return sheet;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000); // cegah tabrakan jika banyak yang submit bersamaan

    // React mengirim JSON sebagai text/plain agar tidak memicu preflight CORS
    const body = JSON.parse(e.postData.contents);

    const nama = String(body.nama || '').trim();
    const menit = Number(String(body.menit).replace(',', '.'));
    const halaman = Number(String(body.halaman).replace(',', '.'));

    // Validasi sisi server
    if (!nama) throw new Error('Nama kosong');
    if (!isFinite(menit) || menit < 0) throw new Error('Menit tidak valid');
    if (!isFinite(halaman) || halaman < 0) throw new Error('Halaman tidak valid');

    const sheet = getSheet_();
    const row = sheet.getLastRow() + 1;

    // Tulis sebagai Number (bukan teks) + atur format angka kolom
    sheet.getRange(row, 1, 1, 4).setValues([[new Date(), nama, menit, halaman]]);
    sheet.getRange(row, 1).setNumberFormat('dd/MM/yyyy HH:mm:ss');
    sheet.getRange(row, 3).setNumberFormat('0');
    sheet.getRange(row, 4).setNumberFormat('0.0#');

    return json_({ status: 'success' });
  } catch (err) {
    return json_({ status: 'error', message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Untuk mengecek apakah deployment aktif (buka URL /exec di browser)
function doGet() {
  return json_({ status: 'ok', message: 'Web App aktif' });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
