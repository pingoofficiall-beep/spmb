import { useState } from "react"
import Shell from "@/components/Shell"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"
import { useSettings } from "@/lib/data"

export default function CekStatus() {
  const s = useSettings()
  const [no, setNo] = useState("")
  const [verif, setVerif] = useState("")
  const [r, setR] = useState(null)
  const [msg, setMsg] = useState("")

  async function cek(e) {
    e.preventDefault()
    setMsg(""); setR(null)
    const { data, error } = await supabase.rpc("cek_status", { p_no: no, p_verif: verif })
    if (error) return setMsg(error.message)
    if (!data?.length) return setMsg("Data tidak ditemukan. Periksa nomor pendaftaran dan data verifikasi.")
    setR(data[0])
  }

  return (
    <Shell settings={s}>
      <div className="mx-auto max-w-xl px-6 pt-16">
        <h1 className="text-4xl font-bold">Cek Status Pendaftaran</h1>
        <Card className="mt-8">
          <form onSubmit={cek} className="grid gap-5">
            <div><Label htmlFor="no">Nomor Pendaftaran</Label><Input id="no" value={no} onChange={(e) => setNo(e.target.value)} required /></div>
            <div><Label htmlFor="v">No. HP atau NISN</Label><Input id="v" value={verif} onChange={(e) => setVerif(e.target.value)} required /></div>
            <Button type="submit" size="lg">Cek Status</Button>
          </form>
        </Card>
        {msg && <p className="mt-6 text-sm text-muted-foreground">{msg}</p>}

        {r && (
          <>
            <Card id="kartu" className="mt-8 flex flex-col-reverse gap-6 sm:flex-row sm:justify-between">
              <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Kartu Pendaftaran · TP {s?.tahun_pelajaran}</p>
              <h2 className="mt-1 text-xl font-bold">{s?.nama_sekolah}</h2>
              <p className="mt-5 font-display text-3xl font-bold">{r.no_pendaftaran}</p>
              <dl className="mt-5 grid grid-cols-[120px_1fr] gap-y-2 text-sm">
                <dt className="text-muted-foreground">Nama</dt><dd className="font-semibold">{r.nama_lengkap}</dd>
                <dt className="text-muted-foreground">Jenis Kelamin</dt><dd>{r.jenis_kelamin}</dd>
                <dt className="text-muted-foreground">Asal Sekolah</dt><dd>{r.asal_sekolah_nama}</dd>
                <dt className="text-muted-foreground">Jurusan</dt><dd>{r.jurusan}</dd>
                <dt className="text-muted-foreground">Status</dt><dd className="font-semibold">{r.status}</dd>
                {r.catatan && (<><dt className="text-muted-foreground">Catatan</dt><dd>{r.catatan}</dd></>)}
              </dl>
              </div>
              {r.foto_kartu && (
                <img src={r.foto_kartu} alt="Pas foto" className="h-40 w-[7.5rem] shrink-0 rounded-md border border-border object-cover" />
              )}
            </Card>
            <Button className="mt-4" variant="outline" onClick={() => window.print()}>Cetak / Simpan PDF</Button>
          </>
        )}
      </div>
    </Shell>
  )
}
