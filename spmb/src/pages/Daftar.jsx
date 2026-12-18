import { useState } from "react"
import { Link } from "react-router-dom"
import Shell from "@/components/Shell"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input, inputCls } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"
import { useSettings, useRows } from "@/lib/data"

const BUCKET = "berkas-pendaftaran"
const AGAMA = ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Konghucu"]
const IMG = "image/jpeg,image/png,image/webp"
const DOK = "application/pdf,image/jpeg,image/png"
// [kunci, label, tipe file yang boleh, maks MB, wajib]
const BERKAS = [
  ["foto", "Pas Foto", IMG, 2, true],
  ["ijazah", "Ijazah / SKL", DOK, 5, true],
  ["kk", "Kartu Keluarga", DOK, 5, true],
  ["lainnya", "Berkas Lainnya (opsional)", DOK, 5, false],
]
const WAJIB = ["nama_lengkap", "jenis_kelamin", "asal_sekolah_nama", "jurusan_id", "no_hp", "email", "email2"]
// Domain contoh / email sementara yang pasti tidak aktif
const PALSU = ["example.com", "example.org", "test.com", "email.com", "mailinator.com", "yopmail.com", "guerrillamail.com", "tempmail.com", "10minutemail.com", "trashmail.com", "sharklasers.com"]
const WAJIB_LENGKAP = ["nisn", "tanggal_lahir", "agama", "alamat"]

function validasi(f, lengkap, files) {
  const e = {}
  const wajib = lengkap ? [...WAJIB, ...WAJIB_LENGKAP] : WAJIB
  wajib.forEach((k) => !f[k] && (e[k] = "Wajib diisi"))
  if (f.no_hp && !/^08\d{8,12}$/.test(f.no_hp)) e.no_hp = "Format: 08xxxxxxxxxx"
  if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email.trim())) e.email = "Format email tidak valid"
  else if (f.email && PALSU.includes(f.email.trim().toLowerCase().split("@")[1])) e.email = "Gunakan email aktif milikmu, bukan email contoh atau sementara"
  if (f.email && f.email2 && f.email.trim().toLowerCase() !== f.email2.trim().toLowerCase()) e.email2 = "Email tidak sama, periksa lagi"
  if (lengkap) {
    if (f.nisn && !/^\d{10}$/.test(f.nisn)) e.nisn = "NISN harus 10 digit"
    if (f.nik && !/^\d{16}$/.test(f.nik)) e.nik = "NIK harus 16 digit"
    BERKAS.forEach(([k, , tipe, mb, wj]) => {
      const file = files[k]
      if (!file) return wj && (e[k] = "Wajib diunggah")
      if (!tipe.split(",").includes(file.type)) e[k] = "Format file tidak didukung"
      else if (file.size > mb * 1024 * 1024) e[k] = `Ukuran maksimal ${mb} MB`
    })
  }
  return e
}

// Cek domain email benar-benar ada (punya server surat) lewat DNS publik Google
async function domainEmailAda(email) {
  try {
    const domain = email.split("@")[1]
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`)
    const j = await r.json()
    return j.Status === 0 && Array.isArray(j.Answer) && j.Answer.length > 0
  } catch {
    return true // kalau pengecekan gagal (offline), jangan menghalangi pendaftar
  }
}

async function unggah(file, folder, nama) {
  const ext = file.name.split(".").pop().toLowerCase()
  const path = `${folder}/${nama}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}

// Pas foto dikecilkan jadi 300x400 (rasio 3:4) supaya ringan dan bisa tampil di kartu cetak
async function kecilkan(file) {
  const bmp = await createImageBitmap(file)
  const W = 300, H = 400
  const c = document.createElement("canvas")
  c.width = W; c.height = H
  const ctx = c.getContext("2d")
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, W, H)
  const skala = Math.max(W / bmp.width, H / bmp.height)
  const w = bmp.width * skala, h = bmp.height * skala
  ctx.drawImage(bmp, (W - w) / 2, (H - h) / 2, w, h)
  return c.toDataURL("image/jpeg", 0.8)
}

export default function Daftar() {
  const s = useSettings()
  const jurusan = useRows("jurusan", (q) => q.order("nama"))
  const [f, setF] = useState({})
  const [files, setFiles] = useState({})
  const [err, setErr] = useState({})
  const [loading, setLoading] = useState(false)
  const [hasil, setHasil] = useState(null)
  const lengkap = s?.mode_form === "lengkap"
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function submit(ev) {
    ev.preventDefault()
    const e = validasi(f, lengkap, files)
    if (Object.keys(e).length) {
      setErr({ ...e, _: "Ada kolom yang belum lengkap atau salah. Periksa pesan merah di atas kolom." })
      document.getElementById(Object.keys(e)[0])?.scrollIntoView({ behavior: "smooth", block: "center" })
      return
    }
    setErr({})
    setLoading(true)
    try {
      const payload = { ...f, email: f.email?.trim().toLowerCase() }
      delete payload.email2
      if (!(await domainEmailAda(payload.email))) {
        setErr({ email: "Domain email tidak ditemukan. Periksa penulisan email.", _: "Email tidak valid. Pastikan email aktif dan ditulis dengan benar." })
        setLoading(false)
        return
      }
      if (lengkap) {
        const folder = crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`
        const paths = {}
        for (const [k] of BERKAS) if (files[k]) paths[k] = await unggah(files[k], folder, k)
        payload.foto_url = paths.foto
        payload.foto_kartu = await kecilkan(files.foto)
        payload.berkas = { ijazah: paths.ijazah, kk: paths.kk, lainnya: paths.lainnya }
      }
      const { data, error } = await supabase.rpc("daftar_siswa", { p: payload })
      if (error) throw error
      setHasil(data)
    } catch (x) {
      setErr({ _: x.message || "Terjadi kesalahan, coba lagi." })
    }
    setLoading(false)
  }

  if (hasil)
    return (
      <Shell settings={s}>
        <div className="mx-auto max-w-lg px-6 pt-20 text-center">
          <h1 className="text-4xl font-bold">Pendaftaran Berhasil</h1>
          <p className="mt-4 text-muted-foreground">Simpan nomor pendaftaranmu:</p>
          <p className="mt-3 rounded-lg border border-border bg-card py-5 font-display text-3xl font-bold">{hasil}</p>
          <p className="mt-4 text-sm text-muted-foreground">Gunakan nomor ini dan No. HP (atau NISN) untuk cek status dan cetak kartu.</p>
          <p className="mt-3 text-sm text-muted-foreground">Hasil seleksi juga dikirim ke email yang kamu isi. Kalau tidak ada di Kotak Masuk, periksa folder Spam atau Promosi.</p>
          <Link to="/status" className={cn(buttonVariants({ size: "lg" }), "mt-8")}>Cetak Kartu Pendaftaran</Link>
        </div>
      </Shell>
    )

  const Pesan = (k) => err[k] && <p className="mt-1 text-xs font-medium text-red-400">{err[k]}</p>
  const Sec = (judul) => lengkap && <h2 className="border-t border-border pt-6 text-lg font-semibold">{judul}</h2>

  const Field = ([k, label, type = "text"]) => (
    <div key={k}>
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} type={type} value={f[k] || ""} onChange={set(k)} />
      {Pesan(k)}
    </div>
  )
  const Pilih = (k, label, opts) => (
    <div key={k}>
      <Label htmlFor={k}>{label}</Label>
      <select id={k} className={inputCls} value={f[k] || ""} onChange={set(k)}>
        <option value="">Pilih</option>
        {opts.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option> })}
      </select>
      {Pesan(k)}
    </div>
  )
  const Berkas = ([k, label, tipe, mb]) => (
    <div key={k}>
      <Label htmlFor={k}>{label}</Label>
      <input
        id={k} type="file" accept={tipe}
        onChange={(e) => setFiles({ ...files, [k]: e.target.files[0] })}
        className={cn(inputCls, "h-auto cursor-pointer py-2 file:mr-3 file:cursor-pointer file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-sm file:text-foreground")}
      />
      <p className="mt-1 text-xs text-muted-foreground">{tipe === IMG ? "JPG, PNG, atau WEBP" : "PDF, JPG, atau PNG"} · maks {mb} MB</p>
      {Pesan(k)}
    </div>
  )

  return (
    <Shell settings={s}>
      <div className="mx-auto max-w-2xl px-6 pt-16">
        <h1 className="text-4xl font-bold">Formulir Pendaftaran</h1>
        {s && !s.pendaftaran_dibuka ? (
          <p className="mt-6 text-muted-foreground">Pendaftaran sedang ditutup.</p>
        ) : (
          <Card className="mt-8">
            <form onSubmit={submit} className="grid gap-5">
              {Sec("Data Pribadi")}
              {Field(["nama_lengkap", "Nama Lengkap"])}
              {Pilih("jenis_kelamin", "Jenis Kelamin", ["Laki-laki", "Perempuan"])}
              {lengkap && (
                <>
                  {Field(["nisn", "NISN"])}
                  {Field(["nik", "NIK"])}
                  {Field(["tempat_lahir", "Tempat Lahir"])}
                  {Field(["tanggal_lahir", "Tanggal Lahir", "date"])}
                  {Pilih("agama", "Agama", AGAMA)}
                  {Field(["alamat", "Alamat"])}
                  {Sec("Data Orang Tua / Wali")}
                  {Field(["nama_ayah", "Nama Ayah"])}
                  {Field(["nama_ibu", "Nama Ibu"])}
                  {Field(["pekerjaan_ortu", "Pekerjaan Orang Tua"])}
                </>
              )}
              {Sec("Asal Sekolah dan Jurusan")}
              {Field(["asal_sekolah_nama", "Asal Sekolah"])}
              {lengkap && Field(["tahun_lulus", "Tahun Lulus", "number"])}
              {Pilih("jurusan_id", "Pilihan Jurusan", jurusan.map((j) => [j.id, j.nama]))}
              {Sec("Kontak")}
              {Field(["no_hp", "Nomor HP", "tel"])}
              {Field(["email", "Email Aktif", "email"])}
              {Field(["email2", "Ulangi Email Aktif", "email"])}
              <p className="-mt-2 text-xs text-muted-foreground">
                Hasil seleksi (diterima atau tidak) dikirim ke email ini. Gunakan email yang benar-benar aktif. Kalau email tidak aktif, pemberitahuan tidak sampai, tetapi status tetap bisa dicek di halaman Cek Status.
              </p>
              {lengkap && (
                <>
                  {Sec("Unggah Berkas")}
                  {BERKAS.map(Berkas)}
                </>
              )}
              {err._ && <p className="text-sm font-medium text-red-400">{err._}</p>}
              <Button type="submit" size="lg" disabled={loading}>{loading ? "Mengirim..." : "Kirim Pendaftaran"}</Button>
            </form>
          </Card>
        )}
      </div>
    </Shell>
  )
}
