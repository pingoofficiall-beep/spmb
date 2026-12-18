-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run.
-- Menyimpan pas foto kecil agar tampil di kartu pendaftaran (cetak / PDF).
-- Foto asli tetap tersimpan privat di bucket berkas-pendaftaran untuk admin.

alter table calon_siswa add column if not exists foto_kartu text;

create or replace function daftar_siswa(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare v_no text;
begin
  if not (select pendaftaran_dibuka from settings_sekolah where id = 1) then
    raise exception 'Pendaftaran sedang ditutup';
  end if;
  if length(coalesce(p->>'foto_kartu', '')) > 150000 then
    raise exception 'Foto terlalu besar';
  end if;
  insert into calon_siswa (nama_lengkap, jenis_kelamin, asal_sekolah_nama, jurusan_id, no_hp,
    nisn, nik, tempat_lahir, tanggal_lahir, agama, alamat, nama_ayah, nama_ibu, pekerjaan_ortu,
    tahun_lulus, foto_url, berkas_url, foto_kartu)
  values (p->>'nama_lengkap', p->>'jenis_kelamin', p->>'asal_sekolah_nama',
    nullif(p->>'jurusan_id','')::uuid, p->>'no_hp',
    nullif(p->>'nisn',''), nullif(p->>'nik',''), nullif(p->>'tempat_lahir',''),
    nullif(p->>'tanggal_lahir','')::date, nullif(p->>'agama',''), nullif(p->>'alamat',''),
    nullif(p->>'nama_ayah',''), nullif(p->>'nama_ibu',''), nullif(p->>'pekerjaan_ortu',''),
    nullif(p->>'tahun_lulus','')::int, nullif(p->>'foto_url',''), p->'berkas',
    nullif(p->>'foto_kartu',''))
  returning no_pendaftaran into v_no;
  return v_no;
end $$;

drop function if exists cek_status(text, text);
create function cek_status(p_no text, p_verif text)
returns table (no_pendaftaran text, nama_lengkap text, jenis_kelamin text,
               asal_sekolah_nama text, jurusan text, status text, catatan text, foto_kartu text)
language sql security definer set search_path = public as $$
  select c.no_pendaftaran, c.nama_lengkap, c.jenis_kelamin, c.asal_sekolah_nama,
         j.nama, c.status, c.catatan, c.foto_kartu
  from calon_siswa c left join jurusan j on j.id = c.jurusan_id
  where c.no_pendaftaran = upper(trim(p_no))
    and (c.no_hp = trim(p_verif) or c.nisn = trim(p_verif))
$$;
grant execute on function daftar_siswa(jsonb) to anon, authenticated;
grant execute on function cek_status(text, text) to anon, authenticated;
