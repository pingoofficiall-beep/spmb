-- Jalankan SEKALI di Supabase > SQL Editor > New query > Run.
-- Satu alamat email hanya boleh dipakai maksimal 3 pendaftaran (kakak-adik masih bisa),
-- supaya tidak ada yang memakai email orang lain berulang kali.
create or replace function batasi_email() returns trigger
language plpgsql as $$
begin
  if new.email is not null and (select count(*) from calon_siswa where email = new.email) >= 3 then
    raise exception 'Email ini sudah dipakai untuk 3 pendaftaran. Gunakan email lain.';
  end if;
  return new;
end $$;

drop trigger if exists batasi_email_trg on calon_siswa;
create trigger batasi_email_trg before insert on calon_siswa
  for each row execute function batasi_email();
