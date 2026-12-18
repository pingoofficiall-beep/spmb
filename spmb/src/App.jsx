import { Routes, Route } from "react-router-dom"
import Landing from "@/pages/Landing"
import Daftar from "@/pages/Daftar"
import CekStatus from "@/pages/CekStatus"
import Login from "@/pages/admin/Login"
import Dashboard from "@/pages/admin/Dashboard"
import Protected from "@/components/Protected"

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/daftar" element={<Daftar />} />
      <Route path="/status" element={<CekStatus />} />
      <Route path="/admin/login" element={<Login />} />
      <Route path="/admin" element={<Protected><Dashboard /></Protected>} />
    </Routes>
  )
}
