import { createClient } from "@supabase/supabase-js"

// Nilai default dipakai kalau environment variable tidak tersedia
// (mis. saat build di Netlify). Key ini bersifat publishable/public,
// jadi aman tertanam di bundle client.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL ||
    "https://ygqhxgdbxkbrzchehsop.supabase.co",
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
    "sb_publishable_0ysSeui5q1RVDfyNjOuOWA_4rtyka5r"
)
