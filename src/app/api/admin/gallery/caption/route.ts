import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { buildDriveImageUrl } from "@/data/gallery"
import { generatePhotoCaption } from "@/lib/cms/ai-caption"
import { isAdminAuthenticated } from "@/lib/cms/auth"
import { getMediaBlob } from "@/lib/cms/media"
import { getCmsData, saveCmsSection } from "@/lib/cms/storage"

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { id?: string; origin?: "upload" | "drive" }
  try {
    body = (await request.json()) as { id?: string; origin?: "upload" | "drive" }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 })
  }

  const id = (body.id ?? "").trim()
  const origin = body.origin === "drive" ? "drive" : "upload"
  if (!id) {
    return NextResponse.json({ error: "Missing photo id" }, { status: 400 })
  }

  let bytes: Uint8Array | null = null
  let mimeType = "image/webp"

  if (origin === "upload") {
    const blob = await getMediaBlob(id)
    if (!blob) {
      return NextResponse.json({ error: "Uploaded image not found" }, { status: 404 })
    }
    bytes = blob.bytes
    mimeType = blob.contentType
  } else {
    const imgRes = await fetch(buildDriveImageUrl(id, 1080))
    if (!imgRes.ok) {
      return NextResponse.json({ error: "Failed to fetch Google Drive photo" }, { status: 502 })
    }
    mimeType = imgRes.headers.get("content-type") || "image/webp"
    bytes = new Uint8Array(await imgRes.arrayBuffer())
  }

  const aiMeta = await generatePhotoCaption(bytes, mimeType)
  if (!aiMeta) {
    return NextResponse.json(
      { error: "Gagal generate AI caption. Cek GEMINI_API_KEY di environment." },
      { status: 502 },
    )
  }

  const current = await getCmsData()
  const nextGallery =
    origin === "upload"
      ? {
          ...current.gallery,
          uploadedPhotos: current.gallery.uploadedPhotos.map((p) =>
            p.id === id
              ? {
                  ...p,
                  caption: aiMeta.caption,
                  location: aiMeta.location,
                  category: aiMeta.category,
                }
              : p,
          ),
        }
      : {
          ...current.gallery,
          overrides: {
            ...current.gallery.overrides,
            [id]: {
              ...(current.gallery.overrides[id] ?? {}),
              caption: aiMeta.caption,
              location: aiMeta.location,
              category: aiMeta.category,
            },
          },
        }

  const saved = await saveCmsSection("gallery", nextGallery)

  try {
    revalidatePath("/gallery")
  } catch {
    // ignore outside cache lifecycle
  }

  return NextResponse.json(
    {
      ...aiMeta,
      data: saved.data,
      backend: saved.backend,
    },
    { headers: { "Cache-Control": "no-store" } },
  )
}
