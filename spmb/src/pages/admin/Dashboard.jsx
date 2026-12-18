import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input, inputCls } from "@/components/ui/input"
import { supabase } from "@/lib/supabase"
import { useSettings } from "@/lib/data"

const STATUS = ["Menunggu Verifikasi", "Terverifikasi", "Diterima", "Ditolak"]

export default function Dashboard() {
  const nav = useNavigate()
  const s = useSettings()
  const [rows, setRows] = useState([])
  const [cari, setCari] = useState("")
  const [info, setInfo] = useState("")

  const load = () =>
    supabase.from("calon_siswa").select("*, jurusan(nama)").order("created_at", { ascending: false }).then(({ data }) => setRows(data || []))
  useEffect(() => { load() }, [])

  const ubah = async (id, patch) => {
    const final = patch.status === "Diterima" || patch.status === "Ditolak"
    if (final && !window.confirm(`Ubah status menjadi "${patch.status}" dan kirim email ke pendaftar?`)) return
    setInfo("")
    const { error } = await supabase.from("calon_siswa").update(patch).eq("id", id)
    if (error) return setInfo("Gagal menyimpan: " + error.message)
    if (final) {
      const { data, error: err2 } = await supabase.functions.invoke("kirim-email", { body: { id } })
      const gagal = data?.error || err2?.message
      setInfo(gagal ? "Status tersimpan, tetapi email tidak terkirim: " + gagal + ". Pendaftar tetap bisa melihat status di halaman Cek Status." : "Status disimpan dan email sudah diserahkan ke Gmail.")
    }
    load()
  }
  const buka = async (path) => {
    const { data } = await supabase.storage.from("berkas-pendaftaran").createSignedUrl(path, 300)
    if (data?.signedUrl) window.open(data.signedUrl, "_blank")
  }
  const keluar = async () => { await supabase.auth.signOut(); nav("/admin/login") }

  const perJurusan = rows.reduce((a, r) => ((a[r.jurusan?.nama || "-"] = (a[r.jurusan?.nama || "-"] || 0) + 1), a), {})
  const tampil = rows.filter((r) => (r.nama_lengkap + r.no_pendaftaran).toLowerCase().includes(cari.toLowerCase()))

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard Admin</h1>
        <Button variant="outline" size="sm" onClick={keluar}>Keluar</Button>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-4">
        <Card><p className="text-sm text-muted-foreground">Total / Target</p><h3 className="mt-2 text-2xl">{rows.length} / {s?.target_siswa ?? 0}</h3></Card>
        {STATUS.slice(0, 3).map((st) => (
          <Card key={st}><p className="text-sm text-muted-foreground">{st}</p><h3 className="mt-2 text-2xl">{rows.filter((r) => r.status === st).length}</h3></Card>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted-foreground">
        Per jurusan: {Object.entries(perJurusan).map(([k, v]) => `${k} (${v})`).join(" · ") || "-"}
      </p>

      {info && <p className="mt-6 text-sm font-medium">{info}</p>}

      <div className="mt-10 flex items-center justify-between gap-4">
        <h2 className="text-xl font-bold">Calon Siswa</h2>
        <Input className="max-w-xs" placeholder="Cari nama / nomor" value={cari} onChange={(e) => setCari(e.target.value)} />
      </div>
      <div className="mt-4 overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-left text-sm">
          <thead className="bg-card text-muted-foreground">
            <tr>{["No. Daftar", "Nama", "Jurusan", "No. HP", "Status", "Catatan", "Berkas", "Email"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {tampil.map((r) => (
              <tr key={r.id} className="border-t border-border transition-colors hover:bg-secondary/40">
                <td className="px-4 py-3 font-semibold">{r.no_pendaftaran}</td>
                <td className="px-4 py-3">{r.nama_lengkap}</td>
                <td className="px-4 py-3">{r.jurusan?.nama}</td>
                <td className="px-4 py-3">{r.no_hp}</td>
                <td className="px-4 py-3">
                  <select className={inputCls + " h-9 min-w-[170px]"} value={r.status} onChange={(e) => ubah(r.id, { status: e.target.value })}>
                    {STATUS.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </td>
                <td className="px-4 py-3">
                  <Input className="h-9 min-w-[160px]" defaultValue={r.catatan || ""} onBlur={(e) => e.target.value !== (r.catatan || "") && ubah(r.id, { catatan: e.target.value })} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3 text-xs">
                    {[["Foto", r.foto_url], ["Ijazah", r.berkas_url?.ijazah], ["KK", r.berkas_url?.kk], ["Lainnya", r.berkas_url?.lainnya]]
                      .filter(([, path]) => path)
                      .map(([nama, path]) => <button key={nama} onClick={() => buka(path)} className="underline hover:text-muted-foreground">{nama}</button>)}
                  </div>
                </td>
                <td className="px-4 py-3 text-xs">
                  <div>{r.email || "-"}</div>
                  <div className="mt-1 text-muted-foreground">
                    {{ terkirim: "Email terkirim", gagal: "Email gagal", tidak_ada: "Tidak ada email" }[r.email_status] || ""}
                  </div>
                </td>
              </tr>
            ))}
            {tampil.length === 0 && <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">Belum ada pendaftar.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  )
}
