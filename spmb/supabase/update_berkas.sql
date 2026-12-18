-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run.
-- Menambah penyimpanan berkas (foto, ijazah, KK, lainnya) untuk formulir lengkap.

-- 1. Kolom berkas_url menjadi JSON (isi: ijazah, kk, lainnya)
alter table calon_siswa alter column berkas_url type jsonb using berkas_url::jsonb;

-- 2. Bucket privat: maks 5 MB, hanya JPG/PNG/WEBP/PDF
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('berkas-pendaftaran', 'berkas-pendaftaran', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update
  set file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 3. Publik hanya boleh mengunggah; hanya admin yang boleh melihat dan menghapus
drop policy if exists "publik unggah berkas" on storage.objects;
create policy "publik unggah berkas" on storage.objects for insert
  to anon, authenticated with check (bucket_id = 'berkas-pendaftaran');

drop policy if exists "admin baca berkas" on storage.objects;
create policy "admin baca berkas" on storage.objects for select
  to authenticated using (bucket_id = 'berkas-pendaftaran' and public.is_admin());

drop policy if exists "admin hapus berkas" on storage.objects;
create policy "admin hapus berkas" on storage.objects for delete
  to authenticated using (bucket_id = 'berkas-pendaftaran' and public.is_admin());

-- 4. Fungsi pendaftaran sekarang ikut menyimpan foto dan berkas
create or replace function daftar_siswa(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare v_no text;
begin
  if not (select pendaftaran_dibuka from settings_sekolah where id = 1) then
    raise exception 'Pendaftaran sedang ditutup';
  end if;
  insert into calon_siswa (nama_lengkap, jenis_kelamin, asal_sekolah_nama, jurusan_id, no_hp,
    nisn, nik, tempat_lahir, tanggal_lahir, agama, alamat, nama_ayah, nama_ibu, pekerjaan_ortu,
    tahun_lulus, foto_url, berkas_url)
  values (p->>'nama_lengkap', p->>'jenis_kelamin', p->>'asal_sekolah_nama',
    nullif(p->>'jurusan_id','')::uuid, p->>'no_hp',
    nullif(p->>'nisn',''), nullif(p->>'nik',''), nullif(p->>'tempat_lahir',''),
    nullif(p->>'tanggal_lahir','')::date, nullif(p->>'agama',''), nullif(p->>'alamat',''),
    nullif(p->>'nama_ayah',''), nullif(p->>'nama_ibu',''), nullif(p->>'pekerjaan_ortu',''),
    nullif(p->>'tahun_lulus','')::int, nullif(p->>'foto_url',''), p->'berkas')
  returning no_pendaftaran into v_no;
  return v_no;
end $$;

-- 5. Aktifkan formulir lengkap (agama, data orang tua, unggah berkas)
update settings_sekolah set mode_form = 'lengkap' where id = 1;
