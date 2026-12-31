import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { generatePhotoCaption } from "@/lib/cms/ai-caption"
import { isAdminAuthenticated } from "@/lib/cms/auth"
import { deleteMediaBlob, saveMediaBlob } from "@/lib/cms/media"
import { getCmsData, saveCmsSection } from "@/lib/cms/storage"
import type { UploadedGalleryPhoto } from "@/lib/cms/types"

const ALLOWED_MIME_RE = /^image\/(?:webp|jpeg|jpg|png|gif|avif)$/i
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024 // 8 MB safety cap (client compresses to ~150KB WebP)

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: "Invalid multipart form data" }, { status: 400 })
  }

  const file = form.get("file")
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing image file" }, { status: 400 })
  }

  const contentType = file.type || "image/webp"
  if (!ALLOWED_MIME_RE.test(contentType)) {
    return NextResponse.json(
      { error: "Format file tidak didukung. Gunakan JPG, PNG, WebP, atau AVIF." },
      { status: 400 },
    )
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Ukuran file maksimal 8MB." }, { status: 400 })
  }

  let caption = String(form.get("caption") ?? "").trim()
  let location = String(form.get("location") ?? "").trim()
  let category = String(form.get("category") ?? "").trim()
  const autoCaption = String(form.get("autoCaption") ?? "1") !== "0"
  const width = Math.max(1, Number(form.get("width")) || 1200)
  const height = Math.max(1, Number(form.get("height")) || 900)

  const id = `up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`
  const bytes = new Uint8Array(await file.arrayBuffer())

  // Save image bytes + auto-generate Gemini Vision caption in parallel when caption is blank
  const needAi = autoCaption && (!caption || !category || category.toLowerCase() === "auto")
  const [, aiMeta] = await Promise.all([
    saveMediaBlob(id, bytes, contentType),
    needAi ? generatePhotoCaption(bytes, contentType) : Promise.resolve(null),
  ])

  if (aiMeta) {
    if (!caption) caption = aiMeta.caption
    if (!location) location = aiMeta.location
    if (!category || category.toLowerCase() === "auto") category = aiMeta.category
  }

  if (!category || category.toLowerCase() === "auto") {
    category = "Latest"
  }

  const newPhoto: UploadedGalleryPhoto = {
    id,
    width,
    height,
    caption,
    location,
    category,
    hidden: false,
    createdAt: new Date().toISOString(),
  }

  const current = await getCmsData()
  const nextGallery = {
    ...current.gallery,
    uploadedPhotos: [newPhoto, ...current.gallery.uploadedPhotos],
  }
  const saved = await saveCmsSection("gallery", nextGallery)

  try {
    revalidatePath("/gallery")
  } catch {
    // ignore outside cache lifecycle
  }

  return NextResponse.json(
    {
      photo: newPhoto,
      aiGenerated: Boolean(aiMeta),
      data: saved.data,
      backend: saved.backend,
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const id = (searchParams.get("id") ?? "").trim()
  if (!id) {
    return NextResponse.json({ error: "Missing photo id" }, { status: 400 })
  }

  await deleteMediaBlob(id)

  const current = await getCmsData()
  const nextGallery = {
    ...current.gallery,
    uploadedPhotos: current.gallery.uploadedPhotos.filter((p) => p.id !== id),
  }
  const saved = await saveCmsSection("gallery", nextGallery)

  try {
    revalidatePath("/gallery")
  } catch {
    // ignore outside cache lifecycle
  }

  return NextResponse.json(
    {
      deletedId: id,
      data: saved.data,
      backend: saved.backend,
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}
