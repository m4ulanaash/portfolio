import type { Metadata } from "next"
import { AdminShell } from "@/components/admin/admin-shell"
import { getConfiguredAdminPassword, isAdminAuthenticated } from "@/lib/cms/auth"
import { getCmsState } from "@/lib/cms/storage"

export const metadata: Metadata = {
  title: "Admin Panel — @m4ulanash",
  description: "Modular CMS Admin Panel for Maulana Syarif Hidayatullah's portfolio.",
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminPage() {
  const passwordConfigured = Boolean(await getConfiguredAdminPassword())
  const authenticated = passwordConfigured ? await isAdminAuthenticated() : false
  const state = authenticated ? await getCmsState() : null

  return (
    <AdminShell
      initialAuthenticated={authenticated}
      passwordConfigured={passwordConfigured}
      initialData={state?.data ?? null}
      initialBackend={state?.backend ?? null}
    />
  )
}
