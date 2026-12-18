import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"

export default function Login() {
  const nav = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [err, setErr] = useState("")

  async function masuk(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password})
    if (error) return setErr(error.masage)
    nav("/admin")
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <Card className="w-full max-w-sm">
        <h1 className="text-2xl font-bold">Login Admin</h1>
        <form onSubmit={masuk} className="mt-6 grid gap-4">
          <div><Label htmlFor="e">Email</Label><Input id="e" type="email" value={email} onChange={(x) => setEmail(x.target.value)} required /></div>
          <div><Label htmlFor="p">Password</Label><Input id="p" type="password" value={password} onChange={(x) => setPassword(x.target.value)} required /></div>
          {err && <p className="text-sm text-muted-foreground">{err}</p>}
          <Button type="submit">Masuk</Button>
        </form>
      </Card>
    </div>
  )
}
