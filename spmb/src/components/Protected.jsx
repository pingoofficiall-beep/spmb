import { useEffect, useState } from "react"
import { Navigate } from "react-router-dom"
import { supabase } from "@/lib/supabase"

// Hanya akun dengan role "admin" di tabel profiles yang boleh masuk
export default function Protected({ children }) {
  const [ok, setOk] = useState(null)
  useEffect(() => {
    ;(async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return setOk(false)
      const { data } = await supabase.from("profiles").select("role").eq("id", session.user.id).single()
      setOk(data?.role === "admin")
    })()
  }, [])
  if (ok === null) return <p className="p-10 text-muted-foreground">Memuat...</p>
  return ok ? children : <Navigate to="/admin/login" replace />
}
