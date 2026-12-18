import { Link } from "react-router-dom"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export default function Shell({ settings, children }) {
  const nama = settings?.nama_sekolah || "SMK NU Tulungagung"
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-border bg-background/70 backdrop-blur-md">
        <div className="mx-auto flex min-h-[72px] max-w-6xl flex-wrap items-center justify-between gap-3 px-6">
          <Link to="/" className="font-display text-lg font-bold transition-opacity hover:opacity-70">{nama}</Link>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="/#jurusan" className="link-u transition-colors hover:text-foreground">Jurusan</Link>
            <Link to="/#cara" className="link-u transition-colors hover:text-foreground">Cara Daftar</Link>
            <Link to="/status" className="link-u transition-colors hover:text-foreground">Cek Status</Link>
            <Link to="/daftar" className={cn(buttonVariants({ size: "sm" }))}>Daftar</Link>
          </nav>
        </div>
      </header>
      {children}
      <footer className="mt-24 border-t border-border bg-card/50 py-12 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-6 text-sm text-muted-foreground">
          <p className="font-display text-base font-semibold text-foreground">{nama}</p>
          <p className="mt-2">{settings?.alamat} {settings?.no_telp && `· ${settings.no_telp}`}</p>
          <p className="mt-6">© {new Date().getFullYear()} {nama}. <Link to="/admin/login" className="underline">Admin</Link></p>
        </div>
      </footer>
    </div>
  )
}
