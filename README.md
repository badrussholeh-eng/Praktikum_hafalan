# Kuesioner Hafalan Al-Qur'an – Praktikum Statistika (Uji Korelasi)

React (Vite) + Tailwind CSS 3 → Google Apps Script → Google Sheets.

## 1. Deploy backend (Google Apps Script)
1. Buat Google Sheet baru (nama bebas).
2. Menu **Extensions (Ekstensi) → Apps Script**.
3. Hapus isi default, tempel isi `apps-script/Code.gs`, lalu **Save**.
4. Klik **Deploy → New deployment → ikon gear → Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Klik **Deploy**, setujui izin (Authorize access → pilih akun → Advanced → Go to project).
6. Salin **Web app URL** (berakhiran `/exec`).
   Cek dengan membukanya di browser: harus muncul `{"status":"ok",...}`.

> Setiap mengubah Code.gs, buat versi baru: **Deploy → Manage deployments → Edit → Version: New version → Deploy**. URL tetap sama.

## 2. Jalankan frontend
```bash
npm install
cp .env.example .env     # lalu isi VITE_SCRIPT_URL dengan URL /exec tadi
npm run dev
```

## 3. Deploy ke Vercel
1. Push proyek ke GitHub, lalu **Add New Project** di Vercel dan pilih repo.
2. Framework otomatis terdeteksi sebagai **Vite**.
3. Di **Settings → Environment Variables** tambahkan `VITE_SCRIPT_URL` = URL `/exec`.
4. **Deploy** (atau Redeploy jika variabel ditambahkan setelahnya).

## Catatan
- Kolom di Sheet: `Timestamp | Nama Lengkap | Rata-rata Waktu Ziyadah (Menit/Hari) [X] | Total Halaman Lancar (Halaman/Minggu) [Y]`.
- X dan Y tersimpan sebagai Number, jadi bisa langsung dipakai `=CORREL(C:C; D:D)`
  (gunakan koma `,` sebagai pemisah jika locale Sheet-mu Indonesia).
- Karena memakai `mode: 'no-cors'`, browser tidak bisa membaca balasan server. Aplikasi menganggap sukses
  bila request terkirim; kegagalan jaringan akan menampilkan pesan error.
