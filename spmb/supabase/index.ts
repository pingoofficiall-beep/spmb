// @ts-nocheck
// Edge Function "kirim-email": dipanggil dari Dashboard Admin saat status menjadi Diterima / Ditolak.
// Secrets (Edge Functions > Secrets): APPS_SCRIPT_URL, APPS_SCRIPT_TOKEN
// Semua hasil dikembalikan dengan status 200: { ok: true } atau { ok: false, error: "..." }.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}
const json = (body: unknown) =>
  new Response(JSON.stringify(body), { status: 200, headers: { ...cors, "Content-Type": "application/json" } })
const esc = (t = "") => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!))

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors })
  try {
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    })

    // Hanya admin yang boleh memicu pengiriman email
    const { data: admin } = await supabase.rpc("is_admin")
    if (!admin) return json({ ok: false, error: "Hanya admin yang boleh mengirim email" })

    const { id } = await req.json()
    const tandai = (status: string) =>
      supabase.from("calon_siswa").update({ email_status: status, email_dikirim_at: new Date().toISOString() }).eq("id", id)

    const { data: s } = await supabase
      .from("calon_siswa")
      .select("nama_lengkap,no_pendaftaran,email,status,catatan,jurusan(nama)")
      .eq("id", id).single()
    if (!s) return json({ ok: false, error: "Data pendaftar tidak ditemukan" })
    if (!["Diterima", "Ditolak"].includes(s.status)) return json({ ok: false, error: "Email hanya untuk status Diterima atau Ditolak" })
    if (!s.email) {
      await tandai("tidak_ada")
      return json({ ok: false, error: "Pendaftar ini tidak punya email" })
    }

    const { data: sek } = await supabase.from("settings_sekolah").select("nama_sekolah,tahun_pelajaran,logo_url").eq("id", 1).single()
    const sekolah = sek?.nama_sekolah ?? "Sekolah"
    const jurusan = (s.jurusan as { nama?: string } | null)?.nama ?? "-"
    const diterima = s.status === "Diterima"

    const subject = `Hasil SPMB ${sekolah}: ${diterima ? "Selamat, kamu diterima" : "Pemberitahuan hasil seleksi"}`
    const logo = sek?.logo_url?.startsWith("http")
      ? `<img src="${esc(sek.logo_url)}" alt="" height="36" style="height:36px;vertical-align:middle;margin-right:12px;border-radius:6px">`
      : ""
    const judul = diterima ? "Kamu Dinyatakan Diterima" : "Hasil Seleksi Pendaftaran"
    const isi = diterima
      ? `Selamat! Berdasarkan hasil verifikasi panitia, kamu dinyatakan <strong>DITERIMA</strong> di ${esc(sekolah)}, Tahun Pelajaran ${esc(sek?.tahun_pelajaran ?? "")}.`
      : `Terima kasih sudah mendaftar di ${esc(sekolah)}. Mohon maaf, saat ini kamu belum dapat kami terima. Tetap semangat dan semoga sukses di kesempatan berikutnya.`
    const baris = (k: string, v: string) =>
      `<tr><td style="padding:8px 0;color:#666;width:42%">${k}</td><td style="padding:8px 0;font-weight:bold">${v}</td></tr>`
    const html = `<div style="background:#f4f4f5;padding:24px 12px;font-family:Arial,Helvetica,sans-serif">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden">
    <tr><td style="background:#0a0a0a;padding:20px 28px;color:#fafafa;font-size:18px">${logo}<strong style="vertical-align:middle">${esc(sekolah)}</strong></td></tr>
    <tr><td style="padding:32px 28px;color:#111;line-height:1.6;font-size:15px">
      <div style="width:64px;height:64px;border-radius:50%;background:#0a0a0a;color:#ffffff;font-size:34px;line-height:64px;text-align:center;margin:0 auto 20px">${diterima ? "&#10003;" : "i"}</div>
      <h2 style="text-align:center;margin:0 0 24px;font-size:22px">${judul}</h2>
      <p style="margin:0 0 16px">Halo ${esc(s.nama_lengkap)},</p>
      <p style="margin:0 0 20px">${isi}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e5e5e5;border-bottom:1px solid #e5e5e5;margin-bottom:20px">
        ${baris("Nomor Pendaftaran", esc(s.no_pendaftaran))}${baris("Jurusan", esc(jurusan))}${baris("Status", esc(s.status))}
      </table>
      ${s.catatan ? `<p style="margin:0 0 20px"><strong>Catatan panitia:</strong> ${esc(s.catatan)}</p>` : ""}
      <p style="margin:0">Salam,<br>Panitia SPMB ${esc(sekolah)} &#10003;</p>
    </td></tr>
    <tr><td style="background:#fafafa;padding:16px 28px;color:#888;font-size:12px;text-align:center">Email resmi dari panitia SPMB ${esc(sekolah)}. Simpan nomor pendaftaranmu.<br>Jika kamu tidak merasa mendaftar, abaikan saja email ini.</td></tr>
  </table></div>`

    // Kirim lewat Google Apps Script milik akun Gmail sekolah
    const res = await fetch(Deno.env.get("APPS_SCRIPT_URL")!, {
      method: "POST",
      headers: { "content-type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ token: Deno.env.get("APPS_SCRIPT_TOKEN"), to: s.email, name: sekolah, subject, html }),
      redirect: "follow",
    })
    const hasil = await res.json().catch(() => null)
    if (!res.ok || !hasil?.ok) {
      await tandai("gagal")
      return json({ ok: false, error: `Pengiriman gagal: ${hasil?.error ?? res.status}` })
    }
    await tandai("terkirim")
    return json({ ok: true })
  } catch (e) {
    return json({ ok: false, error: String(e) })
  }
})
