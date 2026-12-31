import {
  buildDriveImageUrl,
  CURATED_DRIVE_META_MAP,
  DRIVE_GALLERY_FOLDER_ID,
  FALLBACK_GALLERY_PHOTOS,
  type GalleryPhoto,
} from "@/data/gallery"
import { getCmsData } from "@/lib/cms/storage"
import type { GalleryPhotoOverride, UploadedGalleryPhoto } from "@/lib/cms/types"

interface DriveRawEntry {
  id: string
  name: string
  width?: number
  height?: number
}

export interface AdminGalleryPhoto extends GalleryPhoto {
  hidden?: boolean
  filename?: string
  origin?: "upload" | "drive"
}

const IMAGE_EXT_RE = /\.(?:jpe?g|png|webp|gif|avif|heic|heif|bmp|tiff?)$/i

/** Detects camera / phone / hash filenames that shouldn't be shown as captions. */
const RAW_FILENAME_RE =
  /^(?:[a-f0-9]{16,}|(?:img|dsc|pxl|mvimg|vid|photo|image|pic|whatsapp|screenshot|snap|camera|dcim|capture|frame)[-_ ]?\d+.*|\d{6,}[_-]?\d*)$/i

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .trim()
}

function parseFilenameMeta(filename: string): {
  category: string
  caption: string
  location: string
} {
  const base = decodeHtmlEntities(filename).replace(IMAGE_EXT_RE, "").trim()
  if (!base || RAW_FILENAME_RE.test(base)) {
    return { category: "Latest", caption: "", location: "" }
  }

  const parts = base
    .split(/\s+[-–—|]\s+/)
    .map((p) => p.trim())
    .filter(Boolean)

  if (parts.length >= 3) {
    return {
      category: parts[0],
      caption: parts[1],
      location: parts.slice(2).join(" · "),
    }
  }

  if (parts.length === 2) {
    return {
      category: "Latest",
      caption: parts[0],
      location: parts[1],
    }
  }

  return {
    category: "Latest",
    caption: base.replace(/[_]+/g, " "),
    location: "",
  }
}

async function fetchViaDriveApiV3(
  folderId: string,
  apiKey: string,
  bypassCache: boolean,
): Promise<DriveRawEntry[] | null> {
  const query = encodeURIComponent(
    `'${folderId}' in parents and trashed = false and mimeType contains 'image/'`,
  )
  const fields = encodeURIComponent(
    "files(id,name,mimeType,imageMediaMetadata(width,height),modifiedTime)",
  )
  const url = `https://www.googleapis.com/drive/v3/files?q=${query}&pageSize=200&orderBy=createdTime%20desc&fields=${fields}&key=${encodeURIComponent(apiKey)}`

  const res = await fetch(url, bypassCache ? { cache: "no-store" } : { next: { revalidate: 60 } })
  if (!res.ok) return null

  const json = (await res.json()) as {
    files?: Array<{
      id?: string
      name?: string
      imageMediaMetadata?: { width?: number; height?: number }
    }>
  }

  if (!Array.isArray(json.files)) return null

  return json.files
    .filter(
      (
        f,
      ): f is { id: string; name: string; imageMediaMetadata?: { width?: number; height?: number } } =>
        Boolean(f.id && f.name),
    )
    .map((f) => ({
      id: f.id,
      name: f.name,
      width: f.imageMediaMetadata?.width,
      height: f.imageMediaMetadata?.height,
    }))
}

async function fetchViaPublicEmbed(
  folderId: string,
  bypassCache: boolean,
): Promise<DriveRawEntry[] | null> {
  const url = `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#list`
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    },
    ...(bypassCache ? { cache: "no-store" as const } : { next: { revalidate: 60 } }),
  })

  if (!res.ok) return null
  const html = await res.text()
  if (!html || html.includes("accounts.google.com/ServiceLogin")) return null

  const entryRe = /id="entry-([a-zA-Z0-9_-]+)"[\s\S]*?<div class="flip-entry-title">([^<]+)<\/div>/g
  const entries: DriveRawEntry[] = []
  const seen = new Set<string>()

  let match: RegExpExecArray | null
  while ((match = entryRe.exec(html)) !== null) {
    const id = match[1]
    const name = decodeHtmlEntities(match[2])
    if (!id || seen.has(id) || !IMAGE_EXT_RE.test(name)) continue
    seen.add(id)
    entries.push({ id, name })
  }

  return entries.length > 0 ? entries : null
}

function applyOverride(
  base: AdminGalleryPhoto,
  override: GalleryPhotoOverride | undefined,
): AdminGalleryPhoto {
  if (!override) return base
  return {
    ...base,
    caption: override.caption !== undefined ? override.caption : base.caption,
    location: override.location !== undefined ? override.location : base.location,
    category:
      override.category && override.category.trim().length > 0
        ? override.category.trim()
        : base.category,
    hidden: Boolean(override.hidden),
  }
}

function mapUploadedPhoto(item: UploadedGalleryPhoto): AdminGalleryPhoto {
  const url = `/api/gallery/media/${encodeURIComponent(item.id)}`
  return {
    id: item.id,
    src: url,
    fullSrc: url,
    width: item.width,
    height: item.height,
    caption: item.caption,
    location: item.location,
    category: item.category || "Latest",
    hidden: Boolean(item.hidden),
    origin: "upload",
  }
}

export interface LiveGalleryPayload {
  photos: AdminGalleryPhoto[]
  source: "google-drive" | "fallback"
  folderId: string
  updatedAt: string
}

export async function getLiveDriveGallery(options?: {
  bypassCache?: boolean
  includeHidden?: boolean
}): Promise<LiveGalleryPayload> {
  const bypassCache = Boolean(options?.bypassCache)
  const includeHidden = Boolean(options?.includeHidden)

  let enableDriveSync = true
  let folderId = DRIVE_GALLERY_FOLDER_ID
  let overrides: Record<string, GalleryPhotoOverride> = {}
  let uploadedRaw: UploadedGalleryPhoto[] = []

  try {
    const cms = await getCmsData()
    enableDriveSync = cms.gallery.enableDriveSync
    if (cms.gallery.driveFolderId) folderId = cms.gallery.driveFolderId
    overrides = cms.gallery.overrides ?? {}
    uploadedRaw = cms.gallery.uploadedPhotos ?? []
  } catch {
    // Fallback safely to default Drive folder
  }

  const uploadedPhotos = uploadedRaw
    .map(mapUploadedPhoto)
    .filter((item) => includeHidden || !item.hidden)

  if (!enableDriveSync) {
    return {
      photos: uploadedPhotos,
      source: "google-drive",
      folderId,
      updatedAt: new Date().toISOString(),
    }
  }

  const apiKey = process.env.GOOGLE_DRIVE_API_KEY?.trim()

  try {
    let rawEntries: DriveRawEntry[] | null = null

    if (apiKey) {
      rawEntries = await fetchViaDriveApiV3(folderId, apiKey, bypassCache)
    }
    if (!rawEntries) {
      rawEntries = await fetchViaPublicEmbed(folderId, bypassCache)
    }

    if (rawEntries && rawEntries.length > 0) {
      const freshUploads: Array<{ sortOrder: number; photo: AdminGalleryPhoto }> = []
      const curatedMatches: Array<{ sortOrder: number; photo: AdminGalleryPhoto }> = []

      for (let idx = 0; idx < rawEntries.length; idx++) {
        const entry = rawEntries[idx]
        const curated = CURATED_DRIVE_META_MAP.get(entry.id)
        const override = overrides[entry.id]

        if (curated) {
          const merged = applyOverride(
            {
              id: entry.id,
              src: buildDriveImageUrl(entry.id, 1080),
              fullSrc: buildDriveImageUrl(entry.id, 2200),
              width: entry.width ?? curated.width,
              height: entry.height ?? curated.height,
              caption: curated.caption,
              location: curated.location,
              category: curated.category,
              filename: entry.name,
              origin: "drive",
            },
            override,
          )
          curatedMatches.push({
            sortOrder: override?.order ?? curated.order,
            photo: merged,
          })
        } else {
          const parsed = parseFilenameMeta(entry.name)
          const merged = applyOverride(
            {
              id: entry.id,
              src: buildDriveImageUrl(entry.id, 1080),
              fullSrc: buildDriveImageUrl(entry.id, 2200),
              width: entry.width,
              height: entry.height,
              caption: parsed.caption,
              location: parsed.location,
              category: parsed.category,
              filename: entry.name,
              origin: "drive",
            },
            override,
          )
          freshUploads.push({
            sortOrder: override?.order ?? idx - 1000,
            photo: merged,
          })
        }
      }

      const drivePhotos = [...freshUploads, ...curatedMatches]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((item) => item.photo)
        .filter((item) => includeHidden || !item.hidden)

      return {
        photos: [...uploadedPhotos, ...drivePhotos],
        source: "google-drive",
        folderId,
        updatedAt: new Date().toISOString(),
      }
    }
  } catch {
    // Fall through gracefully to fallback CDN list
  }

  const fallbackPhotos = FALLBACK_GALLERY_PHOTOS.map((item) =>
    applyOverride({ ...item, origin: "drive" }, overrides[item.id]),
  ).filter((item) => includeHidden || !item.hidden)

  return {
    photos: [...uploadedPhotos, ...fallbackPhotos],
    source: "fallback",
    folderId,
    updatedAt: new Date().toISOString(),
  }
}
