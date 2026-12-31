import type { Metadata } from "next"
import { PhotoGalleryView } from "@/components/gallery/photo-gallery-view"
import { getLiveDriveGallery } from "@/lib/drive-gallery"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Gallery — Maulana Syarif Hidayatullah",
  description:
    "Live photography gallery synced from Google Drive by Maulana Syarif Hidayatullah (@m4ulanash) — warm interiors, analog corners, and night streets.",
}

export default async function GalleryPage() {
  const initialData = await getLiveDriveGallery()

  return (
    <PhotoGalleryView
      initialPhotos={initialData.photos}
      initialSource={initialData.source}
    />
  )
}
