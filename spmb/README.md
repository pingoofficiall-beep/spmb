# SPMB - Sistem Penerimaan Murid Baru

React (Vite) + Tailwind CSS + shadcn/ui + Supabase. Tema hitam.

## Menjalankan
1. `npm install`
2. Buat proyek di supabase.com, jalankan isi `supabase/schema.sql` di SQL Editor.
3. di `.env`, isi URL dan anon key (Project Settings > API).
4. Authentication > Users > buat user admin, lalu jalankan insert `profiles` (lihat komentar paling bawah schema.sql).
5. `npm run dev`

## Rute
- `/` landing, `/daftar` formulir, `/status` cek status + cetak kartu
- `/admin/login`, `/admin` dashboard (hanya role admin)

## Belum ada (tahap berikutnya)
Pengaturan sekolah, CRUD Jurusan / Asal Sekolah / Pengumuman, unggah foto dan berkas, ekspor data.
Sementara itu isi `jurusan`, `pengumuman`, dan `settings_sekolah` lewat Table Editor Supabase.
Komponen shadcn tambahan: `npx shadcn@latest add dialog table ...` (components.json sudah disiapkan).
