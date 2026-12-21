# SPMB: Sistem Penerimaan Murid Baru

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ECF8E?logo=supabase&logoColor=white)
![Netlify](https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify&logoColor=white)

Proyek portofolio: aplikasi web pendaftaran siswa baru secara online untuk SMK. Calon siswa mengisi formulir dari rumah, mendapat nomor pendaftaran, memantau status seleksi, dan mencetak kartu pendaftaran. Panitia mengelola semua pendaftar lewat dashboard admin, lalu mengirim hasil seleksi lewat email. Tanpa server sendiri: seluruh backend memakai **Supabase** (database, autentikasi, penyimpanan berkas, edge function), dan frontend di-deploy ke **Netlify**.

![Landing page SPMB](docs/screenshot-landing.png)

<!-- Tangkapan layar lain bisa ditambahkan di sini, mis. docs/screenshot-admin.png -->

## Fitur

**Calon siswa**
- Landing page berisi informasi sekolah, daftar jurusan, cara daftar, dan pengumuman terbaru
- Formulir pendaftaran **sederhana** atau **lengkap** (data diri, orang tua, unggah berkas), dipilih dari pengaturan sekolah tanpa deploy ulang
- Validasi per kolom dengan pesan jelas (No. HP, NISN 10 digit, NIK 16 digit, email diisi dua kali)
- Unggah pas foto, ijazah/SKL, dan Kartu Keluarga
- Nomor pendaftaran otomatis berformat `SPMB-YYNNNNN`
- **Cek status** dengan nomor pendaftaran dan No. HP atau NISN, lalu cetak atau simpan **kartu pendaftaran** sebagai PDF

**Panitia (admin)**
- Login khusus admin, dashboard dengan pencarian pendaftar
- Ubah status: Menunggu Verifikasi, Terverifikasi, Diterima, Ditolak, dengan konfirmasi dan catatan
- Buka berkas pendaftar lewat tautan sementara
- Kirim email hasil seleksi otomatis saat status Diterima atau Ditolak, lengkap dengan status pengiriman
- Ringkasan jumlah pendaftar terhadap target, per status, dan per jurusan

## Alur pendaftaran

```
Daftar ──► Menunggu Verifikasi ──► Terverifikasi ──► Diterima / Ditolak
                                                         └─► email hasil seleksi
```

## Arsitektur

```mermaid
flowchart LR
  B[Browser] --> FE["React + Vite<br/>Netlify"]
  FE -->|"RPC: daftar_siswa, cek_status"| DB[("Supabase<br/>Postgres + RLS")]
  FE -->|"login admin"| AUTH["Supabase Auth"]
  FE -->|unggah berkas| ST[("Storage<br/>bucket privat")]
  FE -->|"admin: ubah status"| EF["Edge Function<br/>kirim-email"]
  EF --> GAS["Google Apps Script"]
  GAS --> MAIL[Gmail sekolah]
```

Pengunjung publik tidak membaca tabel secara langsung. Pendaftaran dan cek status berjalan lewat dua fungsi database (`daftar_siswa` dan `cek_status`), sedangkan data pendaftar hanya bisa diakses admin lewat Row Level Security.

## Teknologi

- **Frontend:** React 18, React Router 7, Vite 8, Tailwind CSS 3, komponen shadcn/ui
- **Backend (Supabase):** Postgres dengan Row Level Security, Auth, Storage, Edge Function (Deno)
- **Email:** Google Apps Script yang mengirim lewat akun Gmail sekolah
- **Deploy:** Netlify (konfigurasi di `netlify.toml`)

## Sorotan teknis

- **Tanpa backend sendiri:** logika sensitif ada di fungsi database (`security definer`) dan kebijakan RLS, bukan di klien.
- **Berkas privat:** bucket penyimpanan tidak publik; admin membuka berkas lewat tautan bertanda tangan yang kedaluwarsa dalam 5 menit.
- **Cek status aman:** hasil hanya keluar jika nomor pendaftaran cocok dengan No. HP atau NISN.
- **Pencegahan data sampah:** email diperiksa domainnya, alamat email sementara ditolak, dan trigger database membatasi satu email maksimal 3 pendaftaran (kakak-adik tetap bisa).
- **Kartu pendaftaran ringan:** pas foto dikecilkan di sisi klien menjadi 300×400 px untuk kartu, sementara foto asli tersimpan privat.
- **Email berantai aman:** Edge Function memeriksa bahwa pemanggilnya admin, lalu memanggil Apps Script dengan token rahasia yang tidak pernah sampai ke browser.
- **Konfigurasi dari database:** nama sekolah, target siswa, mode formulir, dan buka/tutup pendaftaran diatur dari tabel pengaturan.
- **SPA di Netlify:** semua rute dialihkan ke `index.html`, dengan header keamanan dan cache panjang untuk aset.

## Struktur repositori

```
.
├── netlify.toml                  konfigurasi build dan deploy
├── PRD SPMB - ....docx           dokumen PRD
└── spmb/                         proyek Vite + React
    ├── src/
    │   ├── pages/                Landing, Daftar, CekStatus, admin/Login, admin/Dashboard
    │   ├── components/           Shell, Protected, komponen UI
    │   └── lib/                  klien Supabase dan data pendukung
    ├── supabase/
    │   ├── schema.sql            tabel, fungsi, dan kebijakan RLS
    │   ├── update_*.sql          penambahan kolom, trigger, dan penyimpanan berkas
    │   ├── seed_jurusan.sql      data awal jurusan
    │   └── index.ts              Edge Function kirim-email
    └── apps-script.gs            skrip pengirim email di Google Apps Script
```


## Rencana pengembangan

- Halaman pengaturan sekolah dan CRUD jurusan, pengumuman, dan asal sekolah (saat ini lewat Table Editor Supabase)
- Filter, pagination, dan detail lengkap pendaftar di dashboard
- Ekspor data ke Excel atau CSV
- Deteksi pendaftar ganda (NISN/NIK) dan penegakan kuota jurusan
- Kirim ulang email yang gagal
