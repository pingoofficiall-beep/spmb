import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// Dipakai kalau tabel "jurusan" di Supabase masih kosong. Ganti lewat Table Editor atau supabase/seed_jurusan.sql
const CONTOH = [
  { id: "c1", nama: "Teknik Komputer dan Jaringan", deskripsi: "Jaringan komputer, perangkat keras, dan administrasi sistem." },
  { id: "c2", nama: "Akuntansi dan Keuangan Lembaga", deskripsi: "Pembukuan, laporan keuangan, dan aplikasi akuntansi." },
  { id: "c3", nama: "Teknik Kendaraan Ringan", deskripsi: "Perawatan dan perbaikan mesin kendaraan ringan." },
  { id: "c4", nama: "Desain Komunikasi Visual", deskripsi: "Desain grafis, multimedia, dan konten kreatif." },
  { id: "c5", nama: "Manajemen Perkantoran dan Layanan Bisnis", deskripsi: "Administrasi perkantoran dan layanan pelanggan." },
]

// "Teknik Komputer dan Jaringan" -> "TKJ"
const singkatan = (nama) =>
  nama.replace(/\(.*\)/, "").split(" ").filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join("")

function Item({ j }) {
  const kode = singkatan(j.nama)
  return (
    <div className="mb-4 rounded-lg border border-border bg-card/80 p-5 backdrop-blur-sm transition-colors duration-300 hover:border-white/30">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg leading-snug">{j.nama}</h3>
        {kode.length > 1 && (
          <span className="rounded-full border border-border px-3 py-1 font-display text-xs font-semibold tracking-widest text-muted-foreground">{kode}</span>
        )}
      </div>
      {j.deskripsi && <p className="mt-2 text-sm text-muted-foreground">{j.deskripsi}</p>}
      {j.kuota && <p className="mt-3 text-sm font-semibold">Kuota: {j.kuota}</p>}
    </div>
  )
}

function Col({ items, dir }) {
  const reps = Math.max(1, Math.ceil(6 / items.length))
  const set = Array.from({ length: reps }).flatMap(() => items)
  return (
    <div className="marquee-col h-[560px] overflow-hidden">
      <div className={dir === "up" ? "marquee-up" : "marquee-down"} style={{ animationDuration: `${set.length * 5.5}s` }}>
        {[0, 1].map((copy) => (
          <div key={copy} aria-hidden={copy === 1}>
            {set.map((j, i) => <Item key={`${copy}-${i}`} j={j} />)}
          </div>
        ))}
      </div>
    </div>
  )
}

export default function JurusanMarquee({ jurusan }) {
  const items = jurusan.length ? jurusan : CONTOH
  return (
    <section id="jurusan" className="mx-auto max-w-6xl px-6 pt-24">
      <div className="grid items-center gap-10 md:grid-cols-[1fr_1.1fr_1fr]">
        <div className="hidden md:block"><Col items={items} dir="up" /></div>
        <div className="text-center">
          <span className="inline-block rounded-full border border-border px-4 py-1.5 text-xs uppercase tracking-widest text-muted-foreground">Jurusan</span>
          <h2 className="reveal mt-5 text-3xl font-bold md:text-5xl">Pilih Jalur Keahlianmu</h2>
          <p className="reveal mt-4 text-muted-foreground">{items.length} pilihan jurusan, dari jaringan komputer sampai bisnis dan desain. Arahkan kursor ke daftar untuk menghentikan gerakannya.</p>
          <Link to="/daftar" className={cn(buttonVariants({ size: "lg" }), "mt-8")}>Daftar Sekarang</Link>
        </div>
        <div><Col items={[...items].reverse()} dir="down" /></div>
      </div>
    </section>
  )
}
