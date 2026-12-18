import { useEffect, useState } from "react"
import { supabase } from "./supabase"

export function useSettings() {
  const [s, setS] = useState(null)
  useEffect(() => {
    supabase.from("settings_sekolah").select("*").eq("id", 1).single().then(({ data }) => setS(data))
  }, [])
  return s
}

// useRows("jurusan", (q) => q.order("created_at"))
export function useRows(table, build = (q) => q) {
  const [rows, setRows] = useState([])
  useEffect(() => {
    build(supabase.from(table).select("*")).then(({ data }) => setRows(data || []))
    // eslint-disable-next-line
  }, [table])
  return rows
}
