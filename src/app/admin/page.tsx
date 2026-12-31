import type { Metadata } from "next"
import { AdminShell } from "@/components/admin/admin-shell"

export const metadata: Metadata = {
  title: "Admin Panel — @m4ulanash",
  description: "Modular CMS Admin Panel for Maulana Syarif Hidayatullah's portfolio.",
  robots: {
    index: false,
    follow: false,
  },
}

export default function AdminPage() {
  return <AdminShell />
}
