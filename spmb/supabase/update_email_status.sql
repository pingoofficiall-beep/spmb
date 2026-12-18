-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run.
-- Mencatat apakah email hasil seleksi berhasil diserahkan ke Gmail atau gagal.
alter table calon_siswa add column if not exists email_status text;
alter table calon_siswa add column if not exists email_dikirim_at timestamptz;
