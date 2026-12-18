import { Link } from "react-router-dom"
import Shell from "@/components/Shell"
import JurusanMarquee from "@/components/JurusanMarquee"
import QuoteSokrates from "@/components/QuoteSokrates"
import { Card } from "@/components/ui/card"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useSettings, useRows } from "@/lib/data"

const LANGKAH = [
  ["Isi Formulir", "Lengkapi data diri dan pilih jurusan."],
  ["Dapat Nomor", "Sistem membuat nomor pendaftaran unik."],
  ["Cetak Kartu", "Cetak kartu pendaftaran dari halaman Cek Status."],
  ["Pantau Status", "Cek verifikasi dan hasil kapan saja."],
]

export default function Landing() {
  const s = useSettings()
  const jurusan = useRows("jurusan", (q) => q.order("created_at"))
  const berita = useRows("pengumuman", (q) => q.eq("published", true).order("created_at", { ascending: false }).limit(3))
  const dibuka = s?.pendaftaran_dibuka

  return (
    <Shell settings={s}>
      <section className="mx-auto max-w-6xl px-6 pb-8 pt-24">
        <span className="inline-block rounded-full border border-border px-4 py-1.5 text-xs uppercase tracking-widest text-muted-foreground animate-fade-up backdrop-blur-sm">
          SPMB · Tahun Pelajaran {s?.tahun_pelajaran}
        </span>
        <h1 className="hero-title mt-6 max-w-3xl text-5xl font-bold leading-[1.05] md:text-7xl">
          Mulai Masa Depanmu di {s?.nama_sekolah || "sekolah kami"}
        </h1>
        <p className="animate-fade-up mt-6 max-w-xl text-lg text-muted-foreground [animation-delay:260ms]">
          Daftar online dari rumah, pantau status pendaftaran, dan cetak kartu pendaftaranmu tanpa antre.
        </p>
        <div className="animate-fade-up mt-9 flex flex-wrap gap-3 [animation-delay:400ms]">
          {dibuka ? (
            <Link to="/daftar" className={cn(buttonVariants({ size: "lg" }))}>Daftar Sekarang</Link>
          ) : (
            <span className="inline-flex h-12 items-center rounded-md border border-border px-8 text-sm text-muted-foreground">Pendaftaran ditutup</span>
          )}
          <Link to="/status" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>Cek Status Pendaftaran</Link>
        </div>
        <div className="animate-fade-up mt-14 grid gap-5 md:grid-cols-3 [animation-delay:540ms]">
          <Card className="lift"><p className="text-sm text-muted-foreground">Status Pendaftaran</p><h3 className="mt-2 text-2xl">{dibuka ? "Dibuka" : "Ditutup"}</h3></Card>
          <Card className="lift"><p className="text-sm text-muted-foreground">Pilihan Jurusan</p><h3 className="mt-2 text-2xl">{jurusan.length} Jurusan</h3></Card>
          <Card className="lift"><p className="text-sm text-muted-foreground">Target Penerimaan</p><h3 className="mt-2 text-2xl">{s?.target_siswa ?? 0} Siswa</h3></Card>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-24">
        <h2 className="reveal text-3xl font-bold md:text-4xl">Informasi Sekolah</h2>
        <dl className="reveal mt-8 divide-y divide-border border-y border-border text-sm">
          {[["Nama Sekolah", s?.nama_sekolah], ["Alamat", s?.alamat], ["No. Telepon", s?.no_telp], ["NPSN", s?.npsn]].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-4 transition-colors hover:bg-card/60"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v || "-"}</dd></div>
          ))}
        </dl>
      </section>

      <JurusanMarquee jurusan={jurusan} />

      <section id="cara" className="mx-auto max-w-6xl px-6 pt-24">
        <h2 className="reveal text-3xl font-bold md:text-4xl">Cara Daftar</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {LANGKAH.map(([t, d], i) => (
            <Card key={t} className="lift">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-sm text-muted-foreground">{i + 1}</span>
              <h3 className="mt-5 text-lg">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pt-24">
        <h2 className="reveal text-3xl font-bold md:text-4xl">Pengumuman Terbaru</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {berita.map((b) => (
            <Card key={b.id} className="lift">
              <p className="text-xs text-muted-foreground">{new Date(b.created_at).toLocaleDateString("id-ID", { dateStyle: "long" })}</p>
              <h3 className="mt-2 text-lg">{b.judul}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{b.isi}</p>
            </Card>
          ))}
          {berita.length === 0 && <p className="text-muted-foreground">Belum ada pengumuman.</p>}
        </div>
      </section>
      <QuoteSokrates />
    </Shell>
  )
}
