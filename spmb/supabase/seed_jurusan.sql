-- Isi / ganti jurusan. Aman dijalankan ulang (jurusan yang namanya sudah ada tidak diduplikasi).
-- Urutan tampil mengikuti kolom urut. Ubah nama dan deskripsi sesuai jurusan sekolahmu.
insert into jurusan (nama, deskripsi, created_at)
select v.nama, v.deskripsi, now() + v.urut * interval '1 second'
from (values
  (1, 'Teknik Komputer dan Jaringan', 'Jaringan komputer, perangkat keras, dan administrasi sistem.'),
  (2, 'Akuntansi dan Keuangan Lembaga', 'Pembukuan, laporan keuangan, dan aplikasi akuntansi.'),
  (3, 'Teknik Kendaraan Ringan', 'Perawatan dan perbaikan mesin kendaraan ringan.'),
  (4, 'Desain Komunikasi Visual', 'Desain grafis, multimedia, dan konten kreatif.'),
  (5, 'Manajemen Perkantoran dan Layanan Bisnis', 'Administrasi perkantoran dan layanan pelanggan.')
) as v(urut, nama, deskripsi)
where not exists (select 1 from jurusan j where j.nama = v.nama);
