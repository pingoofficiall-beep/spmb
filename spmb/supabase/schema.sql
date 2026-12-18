-- Jalankan di Supabase: SQL Editor > New query > Run

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  nama text,
  role text not null default 'admin'
);

create table settings_sekolah (
  id int primary key default 1 check (id = 1),
  nama_sekolah text default 'SMK NU Tulungagung',
  alamat text, no_telp text, npsn text,
  tahun_pelajaran text default '2026/2027',
  logo_url text,
  target_siswa int default 0,
  mode_form text default 'sederhana' check (mode_form in ('sederhana','lengkap')),
  pendaftaran_dibuka boolean default true
);
insert into settings_sekolah (id) values (1);

create table jurusan (
  id uuid primary key default gen_random_uuid(),
  nama text not null, deskripsi text, kuota int,
  created_at timestamptz default now()
);

create table asal_sekolah (
  id uuid primary key default gen_random_uuid(),
  nama_sekolah text not null, alamat text
);

create sequence no_daftar_seq;

create table calon_siswa (
  id uuid primary key default gen_random_uuid(),
  no_pendaftaran text unique not null
    default ('SPMB-' || to_char(now(), 'YY') || lpad(nextval('no_daftar_seq')::text, 5, '0')),
  nama_lengkap text not null,
  jenis_kelamin text check (jenis_kelamin in ('Laki-laki','Perempuan')),
  nisn text check (nisn is null or nisn ~ '^\d{10}$'),
  nik text check (nik is null or nik ~ '^\d{16}$'),
  tempat_lahir text, tanggal_lahir date, agama text, alamat text,
  no_hp text not null check (no_hp ~ '^08\d{8,12}$'),
  nama_ayah text, nama_ibu text, pekerjaan_ortu text,
  asal_sekolah_id uuid references asal_sekolah(id),
  asal_sekolah_nama text,
  tahun_lulus int,
  jurusan_id uuid references jurusan(id),
  foto_url text, berkas_url text,
  status text not null default 'Menunggu Verifikasi'
    check (status in ('Menunggu Verifikasi','Terverifikasi','Diterima','Ditolak')),
  catatan text,
  created_at timestamptz default now()
);

create table pengumuman (
  id uuid primary key default gen_random_uuid(),
  judul text not null, isi text, gambar_url text,
  published boolean default false,
  created_at timestamptz default now()
);

-- Admin = baris di profiles dengan role 'admin'
create function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- RLS
alter table profiles enable row level security;
alter table settings_sekolah enable row level security;
alter table jurusan enable row level security;
alter table asal_sekolah enable row level security;
alter table calon_siswa enable row level security;
alter table pengumuman enable row level security;

create policy "baca profil sendiri" on profiles for select using (id = auth.uid() or is_admin());
create policy "publik baca settings" on settings_sekolah for select using (true);
create policy "admin kelola settings" on settings_sekolah for all using (is_admin()) with check (is_admin());
create policy "publik baca jurusan" on jurusan for select using (true);
create policy "admin kelola jurusan" on jurusan for all using (is_admin()) with check (is_admin());
create policy "admin kelola asal sekolah" on asal_sekolah for all using (is_admin()) with check (is_admin());
create policy "publik baca pengumuman terbit" on pengumuman for select using (published or is_admin());
create policy "admin kelola pengumuman" on pengumuman for all using (is_admin()) with check (is_admin());
create policy "admin kelola calon siswa" on calon_siswa for all using (is_admin()) with check (is_admin());

-- Publik mendaftar lewat RPC (tidak bisa baca/ubah tabel langsung)
create function daftar_siswa(p jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare v_no text;
begin
  if not (select pendaftaran_dibuka from settings_sekolah where id = 1) then
    raise exception 'Pendaftaran sedang ditutup';
  end if;
  insert into calon_siswa (nama_lengkap, jenis_kelamin, asal_sekolah_nama, jurusan_id, no_hp,
    nisn, nik, tempat_lahir, tanggal_lahir, agama, alamat, nama_ayah, nama_ibu, pekerjaan_ortu, tahun_lulus)
  values (p->>'nama_lengkap', p->>'jenis_kelamin', p->>'asal_sekolah_nama',
    nullif(p->>'jurusan_id','')::uuid, p->>'no_hp',
    nullif(p->>'nisn',''), nullif(p->>'nik',''), nullif(p->>'tempat_lahir',''),
    nullif(p->>'tanggal_lahir','')::date, nullif(p->>'agama',''), nullif(p->>'alamat',''),
    nullif(p->>'nama_ayah',''), nullif(p->>'nama_ibu',''), nullif(p->>'pekerjaan_ortu',''),
    nullif(p->>'tahun_lulus','')::int)
  returning no_pendaftaran into v_no;
  return v_no;
end $$;

-- Cek status: hanya mengembalikan data milik nomor pendaftaran + verifikasi (No. HP atau NISN)
create function cek_status(p_no text, p_verif text)
returns table (no_pendaftaran text, nama_lengkap text, jenis_kelamin text,
               asal_sekolah_nama text, jurusan text, status text, catatan text)
language sql security definer set search_path = public as $$
  select c.no_pendaftaran, c.nama_lengkap, c.jenis_kelamin, c.asal_sekolah_nama,
         j.nama, c.status, c.catatan
  from calon_siswa c left join jurusan j on j.id = c.jurusan_id
  where c.no_pendaftaran = upper(trim(p_no))
    and (c.no_hp = trim(p_verif) or c.nisn = trim(p_verif))
$$;

grant execute on function daftar_siswa(jsonb) to anon, authenticated;
grant execute on function cek_status(text, text) to anon, authenticated;

-- Jadikan akun admin setelah membuat user di Authentication > Users:
-- insert into profiles (id, nama, role) values ('<UUID-USER>', 'Nama Admin', 'admin');
