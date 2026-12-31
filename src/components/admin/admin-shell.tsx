"use client"

import * as React from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Camera,
  Database,
  Download,
  ExternalLink,
  Lock,
  LogOut,
  Upload,
} from "lucide-react"
import type { CmsStorageBackend } from "@/lib/cms/storage"
import type { CmsSectionKey, PortfolioCmsData } from "@/lib/cms/types"
import { ADMIN_MODULES } from "./module-registry"
import { CertificationsModule } from "./modules/certifications-module"
import { ExperienceModule } from "./modules/experience-module"
import { GalleryModule } from "./modules/gallery-module"
import { ProfileModule } from "./modules/profile-module"
import { ProjectsModule } from "./modules/projects-module"

export function AdminShell() {
  const [checkingAuth, setCheckingAuth] = React.useState(true)
  const [passwordConfigured, setPasswordConfigured] = React.useState(true)
  const [authenticated, setAuthenticated] = React.useState(false)
  const [data, setData] = React.useState<PortfolioCmsData | null>(null)
  const [backend, setBackend] = React.useState<CmsStorageBackend | null>(null)
  const [activeModule, setActiveModule] = React.useState<CmsSectionKey>("projects")

  // Login form state
  const [password, setPassword] = React.useState("")
  const [authLoading, setAuthLoading] = React.useState(false)
  const [authError, setAuthError] = React.useState("")

  // Save / toast state
  const [saving, setSaving] = React.useState(false)
  const [toast, setToast] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null)
  const importInputRef = React.useRef<HTMLInputElement | null>(null)

  const showToast = React.useCallback((kind: "ok" | "err", text: string) => {
    setToast({ kind, text })
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev))
    }, 3600)
  }, [])

  const fetchCmsState = React.useCallback(async () => {
    const res = await fetch("/api/admin/cms", { cache: "no-store" })
    if (res.status === 401) {
      setAuthenticated(false)
      return
    }
    if (!res.ok) return
    const json = (await res.json()) as {
      data: PortfolioCmsData
      backend: CmsStorageBackend
    }
    setData(json.data)
    setBackend(json.backend)
  }, [])

  React.useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const res = await fetch("/api/admin/auth", { cache: "no-store" })
        if (!res.ok || !alive) return
        const json = (await res.json()) as { authenticated?: boolean; configured?: boolean }
        if (!alive) return
        setPasswordConfigured(Boolean(json.configured))
        if (json.authenticated) {
          setAuthenticated(true)
          await fetchCmsState()
        }
      } finally {
        if (alive) setCheckingAuth(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [fetchCmsState])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (authLoading) return
    setAuthLoading(true)
    setAuthError("")
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean
        error?: string
      }
      if (!res.ok || !json.authenticated) {
        setAuthError(json.error || "Password salah.")
        return
      }
      setPassword("")
      setAuthenticated(true)
      await fetchCmsState()
    } catch {
      setAuthError("Gagal menghubungi server.")
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" })
    setAuthenticated(false)
    setData(null)
  }

  const saveSection = async <K extends CmsSectionKey>(
    section: K,
    value: PortfolioCmsData[K],
  ) => {
    setSaving(true)
    try {
      const res = await fetch("/api/admin/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section, value }),
      })
      if (res.status === 401) {
        setAuthenticated(false)
        showToast("err", "Sesi habis, silakan login lagi.")
        return
      }
      if (!res.ok) {
        showToast("err", "Gagal menyimpan perubahan.")
        return
      }
      const json = (await res.json()) as {
        data: PortfolioCmsData
        backend: CmsStorageBackend
      }
      setData(json.data)
      setBackend(json.backend)
      showToast("ok", "Perubahan disimpan & langsung live!")
    } catch {
      showToast("err", "Koneksi bermasalah saat menyimpan.")
    } finally {
      setSaving(false)
    }
  }

  const resetSection = async (section: CmsSectionKey) => {
    if (!window.confirm(`Reset modul "${section}" kembali ke data bawaan kode?`)) return
    setSaving(true)
    try {
      const res = await fetch(`/api/admin/cms?section=${encodeURIComponent(section)}`, {
        method: "DELETE",
      })
      if (!res.ok) {
        showToast("err", "Gagal mereset modul.")
        return
      }
      const json = (await res.json()) as {
        data: PortfolioCmsData
        backend: CmsStorageBackend
      }
      setData(json.data)
      setBackend(json.backend)
      showToast("ok", `Modul "${section}" direset ke default.`)
    } finally {
      setSaving(false)
    }
  }

  const handleExportJson = () => {
    if (!data) return
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `m4ulanash-cms-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImportJson = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as PortfolioCmsData
      setSaving(true)
      const res = await fetch("/api/admin/cms", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: parsed }),
      })
      if (!res.ok) {
        showToast("err", "Format backup JSON tidak valid.")
        return
      }
      const json = (await res.json()) as {
        data: PortfolioCmsData
        backend: CmsStorageBackend
      }
      setData(json.data)
      setBackend(json.backend)
      showToast("ok", "Backup JSON berhasil di-import & live!")
    } catch {
      showToast("err", "Gagal membaca file JSON.")
    } finally {
      setSaving(false)
    }
  }

  /* ===================== BOOTSTRAP LOADING ===================== */
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-[13.5px] font-medium text-white/50">
        Checking session...
      </div>
    )
  }

  /* ===================== LOGIN GATE ===================== */
  if (!authenticated) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-black p-4 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0"
          style={{
            background:
              "radial-gradient(60% 45% at 20% 0%, rgba(28, 126, 76, 0.22) 0%, transparent 70%), radial-gradient(50% 45% at 85% 10%, rgba(36, 98, 168, 0.18) 0%, transparent 72%)",
          }}
        />
        <div className="pass-dot-grid pointer-events-none fixed inset-0 opacity-30" />

        <div className="relative z-10 w-full max-w-[420px] rounded-[24px] border border-white/12 bg-[#101010] p-8 shadow-[0_30px_90px_rgba(0,0,0,0.85)]">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-white/50 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to portfolio
          </Link>

          <div className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-white/12 bg-white/[0.06] text-white">
            <Lock className="h-5 w-5" />
          </div>

          <h1 className="mt-5 text-[28px] leading-tight font-extrabold tracking-[-0.03em] text-white">
            Admin Panel
          </h1>
          <p className="mt-1.5 text-[13.5px] text-white/55">
            Masuk dengan password admin untuk mengelola konten portofolio{" "}
            <span className="font-mono text-white/75">@m4ulanash</span>.
          </p>

          {!passwordConfigured && (
            <div className="mt-5 rounded-[14px] border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-[12.5px] text-amber-200">
              <code>ADMIN_PASSWORD</code> belum diset di environment server. Set secret-nya dulu di
              Cloudflare Workers atau <code>.env.local</code>.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-3.5">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Admin password"
              autoFocus
              required
              className="h-[48px] w-full rounded-[14px] border border-white/10 bg-[#171719] px-4 text-[14.5px] text-white placeholder:text-white/35 focus:border-white/30 focus:outline-none"
            />
            <button
              type="submit"
              disabled={authLoading || !passwordConfigured}
              className="h-[48px] w-full cursor-pointer rounded-[14px] bg-white text-[14.5px] font-bold text-black transition-colors hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {authLoading ? "Verifying..." : "Sign In"}
            </button>
            {authError && (
              <p className="text-center text-[12.5px] font-medium text-rose-400">{authError}</p>
            )}
          </form>
        </div>
      </div>
    )
  }

  /* ===================== MODULAR ADMIN WORKSPACE ===================== */
  return (
    <div className="relative min-h-screen bg-black text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(58% 42% at 12% 0%, rgba(28, 126, 76, 0.16) 0%, transparent 68%), radial-gradient(50% 42% at 90% 4%, rgba(36, 98, 168, 0.14) 0%, transparent 70%)",
        }}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed right-5 bottom-5 z-50 rounded-full border px-4 py-2.5 text-[13px] font-semibold shadow-[0_14px_40px_rgba(0,0,0,0.75)] backdrop-blur-md ${
            toast.kind === "ok"
              ? "border-white/18 bg-[#151517]/95 text-white"
              : "border-rose-500/35 bg-rose-950/90 text-rose-100"
          }`}
        >
          {toast.text}
        </div>
      )}

      <div className="relative z-10 mx-auto flex min-h-screen max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/[0.08] bg-[#0b0b0c]/90 p-4 backdrop-blur-md lg:sticky lg:top-0 lg:h-screen lg:w-[272px] lg:border-r lg:border-b-0 lg:p-5">
          <div>
            {/* Brand Header */}
            <div className="flex items-center justify-between gap-2 pb-4 lg:pb-6">
              <div>
                <p className="font-mono text-[12px] text-white/50">@m4ulanash</p>
                <p className="text-[18px] font-extrabold tracking-[-0.03em] text-white">
                  Modular CMS
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 font-mono text-[10.5px] text-white/65">
                <Database className="h-3 w-3" />
                {backend === "cloudflare-kv" ? "CF KV" : "Local JSON"}
              </span>
            </div>

            {/* Module Navigation */}
            <nav
              aria-label="Admin modules"
              className="flex gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            >
              {ADMIN_MODULES.map((mod) => {
                const Icon = mod.icon
                const active = activeModule === mod.id
                const count = data && mod.getCount ? mod.getCount(data) : null

                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveModule(mod.id)}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-left transition-all lg:w-full ${
                      active
                        ? "bg-white text-black shadow-[0_6px_22px_rgba(255,255,255,0.14)]"
                        : "text-white/65 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="text-[13.5px] font-bold">{mod.label}</span>
                    </span>
                    {count !== null && (
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold ${
                          active ? "bg-black/12 text-black" : "bg-white/[0.07] text-white/55"
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Footer Utilities */}
          <div className="mt-4 hidden space-y-2 border-t border-white/[0.08] pt-4 lg:block">
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                target="_blank"
                className="inline-flex h-[36px] items-center justify-center gap-1.5 rounded-[11px] border border-white/10 bg-white/[0.04] text-[12px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Site
              </Link>
              <Link
                href="/gallery"
                target="_blank"
                className="inline-flex h-[36px] items-center justify-center gap-1.5 rounded-[11px] border border-white/10 bg-white/[0.04] text-[12px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
              >
                <Camera className="h-3.5 w-3.5" />
                Gallery
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-[11px] border border-white/10 bg-white/[0.04] text-[12px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Export
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-[11px] border border-white/10 bg-white/[0.04] text-[12px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5" />
                Import
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                onChange={(e) => void handleImportJson(e)}
                className="hidden"
              />
            </div>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-[11px] border border-white/10 bg-transparent text-[12.5px] font-semibold text-white/55 transition-colors hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Active Module Main Stage */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          {!data ? (
            <div className="flex h-64 items-center justify-center text-[14px] text-white/50">
              Loading CMS data...
            </div>
          ) : (
            <div className="mx-auto max-w-[960px]">
              {activeModule === "profile" && (
                <ProfileModule
                  value={data.profile}
                  saving={saving}
                  onSave={(next) => saveSection("profile", next)}
                  onReset={() => resetSection("profile")}
                />
              )}

              {activeModule === "projects" && (
                <ProjectsModule
                  value={data.projects}
                  saving={saving}
                  onSave={(next) => saveSection("projects", next)}
                  onReset={() => resetSection("projects")}
                />
              )}

              {activeModule === "experiences" && (
                <ExperienceModule
                  value={data.experiences}
                  saving={saving}
                  onSave={(next) => saveSection("experiences", next)}
                  onReset={() => resetSection("experiences")}
                />
              )}

              {activeModule === "certifications" && (
                <CertificationsModule
                  value={data.certifications}
                  saving={saving}
                  onSave={(next) => saveSection("certifications", next)}
                  onReset={() => resetSection("certifications")}
                />
              )}

              {activeModule === "gallery" && (
                <GalleryModule
                  value={data.gallery}
                  saving={saving}
                  onSave={(next) => saveSection("gallery", next)}
                  onReset={() => resetSection("gallery")}
                  onSyncCms={(nextData) => setData(nextData)}
                  onNotify={showToast}
                />
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
