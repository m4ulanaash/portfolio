"use client"

import * as React from "react"
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  FolderOpen,
  ImagePlus,
  Loader2,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react"
import type {
  CmsGalleryConfig,
  GalleryPhotoOverride,
  PortfolioCmsData,
  UploadedGalleryPhoto,
} from "@/lib/cms/types"
import type { AdminGalleryPhoto } from "@/lib/drive-gallery"
import { FieldLabel, ModuleActionHeader, ModuleCard, TextInput } from "../admin-primitives"

interface GalleryModuleProps {
  value: CmsGalleryConfig
  saving: boolean
  onSave: (next: CmsGalleryConfig) => Promise<void>
  onReset: () => Promise<void>
  onSyncCms: (nextData: PortfolioCmsData) => void
  onNotify: (kind: "ok" | "err", text: string) => void
}

function extractDriveFolderId(input: string): string {
  const trimmed = input.trim()
  const match = trimmed.match(/\/folders\/([a-zA-Z0-9_-]+)/)
  if (match?.[1]) return match[1]
  return trimmed
}

/**
 * Optimizes an image client-side to crisp WebP (max 1800px) and returns intrinsic width/height
 * so uploads are fast (~100-250KB) and fit thousands of photos inside Cloudflare KV free tier.
 */
async function compressImageForUpload(file: File): Promise<{
  blob: Blob
  width: number
  height: number
}> {
  const bitmap = await createImageBitmap(file)
  const maxDim = 1800
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")
  if (!ctx) {
    bitmap.close()
    return { blob: file, width: bitmap.width, height: bitmap.height }
  }
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), "image/webp", 0.86),
  )

  return {
    blob: blob ?? file,
    width,
    height,
  }
}

export function GalleryModule({
  value,
  saving,
  onSave,
  onReset,
  onSyncCms,
  onNotify,
}: GalleryModuleProps) {
  const [draft, setDraft] = React.useState<CmsGalleryConfig>(value)
  const [drivePhotos, setDrivePhotos] = React.useState<AdminGalleryPhoto[]>([])
  const [loadingDrive, setLoadingDrive] = React.useState(false)
  const [driveSource, setDriveSource] = React.useState<string>("")

  // Direct Upload state
  const [uploadCaption, setUploadCaption] = React.useState("")
  const [uploadLocation, setUploadLocation] = React.useState("")
  const [uploadCategory, setUploadCategory] = React.useState("Auto")
  const [uploading, setUploading] = React.useState(false)
  const [uploadProgress, setUploadProgress] = React.useState("")
  const [captioningId, setCaptioningId] = React.useState<string | null>(null)
  const [dragActive, setDragActive] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    setDraft(value)
  }, [value])

  const loadDrivePhotos = React.useCallback(async () => {
    setLoadingDrive(true)
    try {
      const res = await fetch("/api/gallery?refresh=1&includeHidden=1", { cache: "no-store" })
      if (!res.ok) return
      const json = (await res.json()) as {
        photos?: AdminGalleryPhoto[]
        source?: string
      }
      if (Array.isArray(json.photos)) {
        setDrivePhotos(json.photos.filter((p) => p.origin !== "upload"))
        setDriveSource(json.source ?? "")
      }
    } finally {
      setLoadingDrive(false)
    }
  }, [])

  React.useEffect(() => {
    void loadDrivePhotos()
  }, [loadDrivePhotos])

  const dirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(value),
    [draft, value],
  )

  const handleUploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"))
    if (files.length === 0) {
      onNotify("err", "Pilih file gambar (JPG, PNG, WebP, atau AVIF).")
      return
    }

    setUploading(true)
    let uploadedCount = 0
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        setUploadProgress(`Upload & generate AI caption ${i + 1}/${files.length}...`)

        const { blob, width, height } = await compressImageForUpload(file)
        const form = new FormData()
        form.append("file", new File([blob], "photo.webp", { type: blob.type || "image/webp" }))
        form.append("caption", files.length === 1 ? uploadCaption.trim() : "")
        form.append("location", uploadLocation.trim())
        form.append("category", uploadCategory.trim() || "Auto")
        form.append("autoCaption", "1")
        form.append("width", String(width))
        form.append("height", String(height))

        const res = await fetch("/api/admin/gallery/upload", {
          method: "POST",
          body: form,
        })
        const json = (await res.json().catch(() => ({}))) as {
          data?: PortfolioCmsData
          error?: string
        }
        if (!res.ok || !json.data) {
          onNotify("err", json.error || `Gagal upload ${file.name}.`)
          continue
        }
        onSyncCms(json.data)
        setDraft(json.data.gallery)
        uploadedCount++
      }

      if (uploadedCount > 0) {
        setUploadCaption("")
        onNotify(
          "ok",
          uploadedCount === 1
            ? "Foto berhasil di-upload & langsung live di /gallery!"
            : `${uploadedCount} foto berhasil di-upload & langsung live!`,
        )
      }
    } catch {
      onNotify("err", "Terjadi kendala saat upload foto.")
    } finally {
      setUploading(false)
      setUploadProgress("")
    }
  }

  const handleAiCaption = async (id: string, origin: "upload" | "drive") => {
    setCaptioningId(id)
    try {
      const res = await fetch("/api/admin/gallery/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, origin }),
      })
      const json = (await res.json().catch(() => ({}))) as {
        caption?: string
        data?: PortfolioCmsData
        error?: string
      }
      if (!res.ok || !json.data) {
        onNotify("err", json.error || "Gagal generate AI caption.")
        return
      }
      onSyncCms(json.data)
      setDraft(json.data.gallery)
      onNotify("ok", `AI Caption: "${json.caption}"`)
    } catch {
      onNotify("err", "Koneksi gagal saat generate AI caption.")
    } finally {
      setCaptioningId(null)
    }
  }

  const handleDeleteUploaded = async (id: string) => {
    if (!window.confirm("Hapus foto ini permanen dari galeri?")) return
    try {
      const res = await fetch(`/api/admin/gallery/upload?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      })
      const json = (await res.json().catch(() => ({}))) as {
        data?: PortfolioCmsData
        error?: string
      }
      if (!res.ok || !json.data) {
        onNotify("err", json.error || "Gagal menghapus foto.")
        return
      }
      onSyncCms(json.data)
      setDraft(json.data.gallery)
      onNotify("ok", "Foto dihapus dari galeri.")
    } catch {
      onNotify("err", "Gagal menghubungi server.")
    }
  }

  const updateUploadedPhoto = (id: string, patch: Partial<UploadedGalleryPhoto>) => {
    setDraft((prev) => ({
      ...prev,
      uploadedPhotos: prev.uploadedPhotos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }))
  }

  const moveUploadedPhoto = (idx: number, delta: -1 | 1) => {
    setDraft((prev) => {
      const target = idx + delta
      if (target < 0 || target >= prev.uploadedPhotos.length) return prev
      const copy = [...prev.uploadedPhotos]
      const [moved] = copy.splice(idx, 1)
      copy.splice(target, 0, moved)
      return { ...prev, uploadedPhotos: copy }
    })
  }

  const updateOverride = (photoId: string, patch: Partial<GalleryPhotoOverride>) => {
    setDraft((prev) => {
      const existing = prev.overrides[photoId] ?? {}
      return {
        ...prev,
        overrides: {
          ...prev.overrides,
          [photoId]: { ...existing, ...patch },
        },
      }
    })
  }

  return (
    <div>
      <ModuleActionHeader
        title="Gallery"
        description="Upload foto langsung dari sini (tanpa Google Drive) atau sinkronkan juga dari folder Drive."
        dirty={dirty}
        saving={saving}
        onSave={async () => {
          await onSave(draft)
          void loadDrivePhotos()
        }}
        onReset={async () => {
          await onReset()
          void loadDrivePhotos()
        }}
      />

      <div className="space-y-5">
        {/* ================= DIRECT UPLOAD CARD ================= */}
        <ModuleCard>
          <div className="mb-4">
            <h2 className="text-[15px] font-bold text-white">Upload Foto Langsung + AI Auto-Caption</h2>
            <p className="mt-0.5 text-[12.5px] text-white/45">
              Drag &amp; drop foto apa aja — kalau Caption/Location dikosongin,{" "}
              <strong>Gemini Vision</strong> otomatis buatin caption estetik, setting lokasi, &amp;
              kategorinya lalu langsung live di <code>/gallery</code>.
            </p>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <FieldLabel hint="Kosongin = AI otomatis">Caption</FieldLabel>
              <TextInput
                placeholder="Kosongkan biar diisi Gemini AI"
                value={uploadCaption}
                onChange={(e) => setUploadCaption(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel hint="Kosongin = AI otomatis">Location</FieldLabel>
              <TextInput
                placeholder="Kosongkan biar diisi Gemini AI"
                value={uploadLocation}
                onChange={(e) => setUploadLocation(e.target.value)}
              />
            </div>
            <div>
              <FieldLabel hint="Auto = pilih AI">Category</FieldLabel>
              <TextInput
                placeholder="Auto / Night / Analog / Cafe"
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value)}
              />
            </div>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragActive(false)
              if (e.dataTransfer.files?.length) {
                void handleUploadFiles(e.dataTransfer.files)
              }
            }}
            onClick={() => !uploading && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && !uploading) {
                e.preventDefault()
                fileInputRef.current?.click()
              }
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-[18px] border border-dashed px-6 py-9 text-center transition-colors ${
              dragActive
                ? "border-white/50 bg-white/[0.08]"
                : "border-white/16 bg-[#151517] hover:border-white/30 hover:bg-white/[0.04]"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files?.length) {
                  void handleUploadFiles(e.target.files)
                }
                e.target.value = ""
              }}
              className="hidden"
            />
            {uploading ? (
              <>
                <Loader2 className="h-7 w-7 animate-spin text-white/80" />
                <p className="mt-3 text-[13.5px] font-semibold text-white">{uploadProgress}</p>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/14 bg-white/[0.06] text-white/80">
                  <ImagePlus className="h-5 w-5" />
                </div>
                <p className="mt-3 text-[14px] font-bold text-white">
                  Klik atau seret foto ke sini
                </p>
                <p className="mt-1 text-[12px] text-white/45">
                  Mendukung JPG, PNG, WebP, AVIF · Multi-upload · Auto-WebP HD
                </p>
              </>
            )}
          </div>
        </ModuleCard>

        {/* ================= DIRECT UPLOADED PHOTOS MANAGER ================= */}
        {draft.uploadedPhotos.length > 0 && (
          <ModuleCard>
            <div className="mb-4">
              <h2 className="text-[15px] font-bold text-white">
                Direct Uploads ({draft.uploadedPhotos.length})
              </h2>
              <p className="mt-0.5 text-[12.5px] text-white/45">
                Tampil paling atas di <code>/gallery</code>. Edit caption/lokasi/kategori lalu klik{" "}
                <strong>Save Changes</strong>, atau hapus permanen langsung.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {draft.uploadedPhotos.map((photo, idx) => (
                <div
                  key={photo.id}
                  className={`flex gap-3.5 rounded-[16px] border p-3.5 transition-opacity ${
                    photo.hidden
                      ? "border-white/[0.05] bg-white/[0.015] opacity-55"
                      : "border-white/[0.08] bg-[#151517]"
                  }`}
                >
                  <div className="h-24 w-20 shrink-0 overflow-hidden rounded-[12px] border border-white/10 bg-black">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/api/gallery/media/${encodeURIComponent(photo.id)}`}
                      alt={photo.caption || photo.id}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-mono text-[10.5px] text-white/40">
                        {photo.width}×{photo.height}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleAiCaption(photo.id, "upload")}
                          disabled={captioningId === photo.id}
                          title="Generate caption with Gemini AI"
                          aria-label="Generate AI caption"
                          className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border border-white/14 bg-white/[0.06] px-2 text-[10.5px] font-semibold text-white/80 hover:bg-white/16 hover:text-white disabled:opacity-50"
                        >
                          {captioningId === photo.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Sparkles className="h-3 w-3" />
                          )}
                          AI
                        </button>
                        <button
                          type="button"
                          onClick={() => moveUploadedPhoto(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move up"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveUploadedPhoto(idx, 1)}
                          disabled={idx === draft.uploadedPhotos.length - 1}
                          aria-label="Move down"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/65 hover:text-white disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateUploadedPhoto(photo.id, { hidden: !photo.hidden })
                          }
                          aria-label={photo.hidden ? "Show" : "Hide"}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/65 hover:text-white"
                        >
                          {photo.hidden ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteUploaded(photo.id)}
                          aria-label="Delete photo"
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="Caption"
                      value={photo.caption}
                      onChange={(e) => updateUploadedPhoto(photo.id, { caption: e.target.value })}
                      className="h-[34px] w-full rounded-[9px] border border-white/10 bg-[#101012] px-2.5 text-[12.5px] text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Location"
                        value={photo.location}
                        onChange={(e) =>
                          updateUploadedPhoto(photo.id, { location: e.target.value })
                        }
                        className="h-[32px] w-full rounded-[9px] border border-white/10 bg-[#101012] px-2.5 text-[12px] text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Category"
                        value={photo.category}
                        onChange={(e) =>
                          updateUploadedPhoto(photo.id, { category: e.target.value })
                        }
                        className="h-[32px] w-full rounded-[9px] border border-white/10 bg-[#101012] px-2.5 text-[12px] text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ModuleCard>
        )}

        {/* ================= GOOGLE DRIVE SYNC (OPTIONAL / TOGGLEABLE) ================= */}
        <ModuleCard>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-bold text-white">Google Drive Sync (Opsional)</h2>
              <p className="mt-0.5 text-[12.5px] text-white/45">
                Bisa tetap nyala bareng Direct Upload, atau matikan kalau mau 100% upload lewat
                Admin Panel saja.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, enableDriveSync: !prev.enableDriveSync }))
                }
                className={`h-[34px] cursor-pointer rounded-full px-4 text-[12px] font-bold transition-colors ${
                  draft.enableDriveSync
                    ? "bg-white text-black"
                    : "border border-white/14 bg-white/[0.05] text-white/60 hover:text-white"
                }`}
              >
                {draft.enableDriveSync ? "Drive Sync: ON" : "Drive Sync: OFF"}
              </button>
              {draft.enableDriveSync && (
                <button
                  type="button"
                  onClick={() => void loadDrivePhotos()}
                  disabled={loadingDrive}
                  className="inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-3 text-[12px] font-semibold text-white/75 hover:bg-white/10"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingDrive ? "animate-spin" : ""}`} />
                  Sync
                </button>
              )}
            </div>
          </div>

          {draft.enableDriveSync && (
            <>
              <div className="mt-4 flex flex-wrap items-end gap-2">
                <div className="min-w-0 flex-1">
                  <FieldLabel hint="Link folder Drive atau Folder ID">Drive Folder ID</FieldLabel>
                  <TextInput
                    value={draft.driveFolderId}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        driveFolderId: extractDriveFolderId(e.target.value),
                      }))
                    }
                  />
                </div>
                <a
                  href={`https://drive.google.com/drive/folders/${draft.driveFolderId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-[12px] border border-white/12 bg-white/[0.05] px-3.5 text-[12.5px] font-semibold text-white/80 hover:bg-white/10"
                >
                  <FolderOpen className="h-3.5 w-3.5" />
                  Open
                </a>
              </div>

              <div className="mt-5 border-t border-white/[0.08] pt-5">
                <p className="mb-3 text-[13px] font-semibold text-white/70">
                  Synced Drive Frames ({drivePhotos.length})
                  {driveSource ? ` · ${driveSource}` : ""}
                </p>

                {loadingDrive && drivePhotos.length === 0 ? (
                  <p className="py-6 text-center text-[13px] text-white/45">
                    Mengambil foto dari Google Drive...
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {drivePhotos.map((photo) => {
                      const ov = draft.overrides[photo.id]
                      const caption = ov?.caption !== undefined ? ov.caption : photo.caption
                      const location = ov?.location !== undefined ? ov.location : photo.location
                      const category = ov?.category !== undefined ? ov.category : photo.category
                      const hidden = ov?.hidden !== undefined ? ov.hidden : Boolean(photo.hidden)

                      return (
                        <div
                          key={photo.id}
                          className={`flex gap-3.5 rounded-[16px] border p-3.5 transition-opacity ${
                            hidden
                              ? "border-white/[0.05] bg-white/[0.015] opacity-55"
                              : "border-white/[0.08] bg-[#151517]"
                          }`}
                        >
                          <div className="h-24 w-20 shrink-0 overflow-hidden rounded-[12px] border border-white/10 bg-black">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={photo.src}
                              alt={caption || photo.id}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>

                          <div className="min-w-0 flex-1 space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="truncate font-mono text-[10.5px] text-white/40">
                                {photo.filename || photo.id}
                              </span>
                              <div className="flex shrink-0 items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => void handleAiCaption(photo.id, "drive")}
                                  disabled={captioningId === photo.id}
                                  title="Generate caption with Gemini AI"
                                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2 py-0.5 text-[10.5px] font-semibold text-white/75 hover:bg-white/14 hover:text-white disabled:opacity-50"
                                >
                                  {captioningId === photo.id ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Sparkles className="h-3 w-3" />
                                  )}
                                  AI
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateOverride(photo.id, { hidden: !hidden })}
                                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                                    hidden
                                      ? "border-rose-500/30 bg-rose-500/15 text-rose-200"
                                      : "border-white/12 bg-white/[0.05] text-white/70 hover:text-white"
                                  }`}
                                >
                                  {hidden ? (
                                    <EyeOff className="h-3 w-3" />
                                  ) : (
                                    <Eye className="h-3 w-3" />
                                  )}
                                  {hidden ? "Hidden" : "Visible"}
                                </button>
                              </div>
                            </div>

                            <input
                              type="text"
                              placeholder="Caption"
                              value={caption}
                              onChange={(e) =>
                                updateOverride(photo.id, { caption: e.target.value })
                              }
                              className="h-[34px] w-full rounded-[9px] border border-white/10 bg-[#101012] px-2.5 text-[12.5px] text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                            />

                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="Location"
                                value={location}
                                onChange={(e) =>
                                  updateOverride(photo.id, { location: e.target.value })
                                }
                                className="h-[32px] w-full rounded-[9px] border border-white/10 bg-[#101012] px-2.5 text-[12px] text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                              />
                              <input
                                type="text"
                                placeholder="Category"
                                value={category}
                                onChange={(e) =>
                                  updateOverride(photo.id, { category: e.target.value })
                                }
                                className="h-[32px] w-full rounded-[9px] border border-white/10 bg-[#101012] px-2.5 text-[12px] text-white placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </ModuleCard>
      </div>
    </div>
  )
}
