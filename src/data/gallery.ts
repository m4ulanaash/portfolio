export interface GalleryPhoto {
  /** Google Drive file ID */
  id: string
  /** Grid image URL (Google CDN w1080) */
  src: string
  /** Fullscreen lightbox HD image URL (Google CDN w2200) */
  fullSrc: string
  /** Optional intrinsic pixel width (prevents CLS when known) */
  width?: number
  /** Optional intrinsic pixel height (prevents CLS when known) */
  height?: number
  /** Short editorial caption displayed on hover & in the minimalist lightbox */
  caption: string
  /** Place / setting label displayed under the caption */
  location: string
  /** Filter category tag */
  category: string
}

export interface CuratedPhotoMeta {
  id: string
  order: number
  width: number
  height: number
  caption: string
  location: string
  category: "Night" | "Analog" | "Cafe"
}

export const DRIVE_GALLERY_FOLDER_ID =
  process.env.GOOGLE_DRIVE_GALLERY_FOLDER_ID || "1kMmMElo5MfXLSt1msQVSFDu7_7JapCST"

export function buildDriveImageUrl(fileId: string, width = 1080): string {
  return `https://lh3.googleusercontent.com/d/${fileId}=w${width}`
}

/**
 * Curated metadata for existing Google Drive frames so they keep clean captions,
 * categories, intrinsic ratios, and an interleaved portrait/landscape masonry rhythm.
 *
 * Any NEW photo uploaded to the Google Drive "Camera" folder automatically appears
 * at the top of `/gallery` without needing to touch this file!
 */
export const CURATED_DRIVE_PHOTOS: CuratedPhotoMeta[] = [
  {
    id: "1TFONFxkWK5VrHKeHmz037iGsXnnPkv8i",
    order: 1,
    width: 1080,
    height: 721,
    caption: "Warm storefront glow at dusk",
    location: "Fanaticoffee",
    category: "Night",
  },
  {
    id: "1nW_qxS4iv8DKJ-a7OQpiw-OMfYG6C_bk",
    order: 2,
    width: 1080,
    height: 1621,
    caption: "Red lanterns and midnight convenience neon",
    location: "Night Street",
    category: "Night",
  },
  {
    id: "1utggpqdnfvt0vh8V6wVCHL_a6pM0RV8u",
    order: 3,
    width: 1080,
    height: 721,
    caption: "Vintage organ, CRT television & rotary phone",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "1qdTzYfDL-1sVAXScWQ4-ZvA2POIjj9ui",
    order: 4,
    width: 1080,
    height: 1621,
    caption: "Late evening chatter under warm tungsten",
    location: "INERU",
    category: "Night",
  },
  {
    id: "1uXKVUGklULBZ_DVw3rV93DgNV314LB-F",
    order: 5,
    width: 1080,
    height: 721,
    caption: "Mechanical keys from an older era",
    location: "Olympia Typewriter",
    category: "Analog",
  },
  {
    id: "1Tx9UsyFG1yKcngu8ZrIc2DyNCX0X5YRl",
    order: 6,
    width: 1080,
    height: 1920,
    caption: "City lights and tail-light trails from above",
    location: "Night Walk",
    category: "Night",
  },
  {
    id: "1fD7A-6kvKrAI4K2lz6D5P-Sm1mV7bj2r",
    order: 7,
    width: 1080,
    height: 721,
    caption: "Twin porthole mirrors framing the cassette wall",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "1wXQ2YF3ECXdrmZLSrN2sVQL1OsbB-GFJ",
    order: 8,
    width: 1080,
    height: 1621,
    caption: "Crimson neon against a quiet hallway",
    location: "Tanamera",
    category: "Night",
  },
  {
    id: "19Ax_64ZToOsdeJKV7GeUteKn9qWueruW",
    order: 9,
    width: 1080,
    height: 721,
    caption: "Boomboxes, reel deck, and analog nostalgia",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "18dtJ2G33XBIOuMZAJKhC1YeWALvxmBht",
    order: 10,
    width: 1080,
    height: 1920,
    caption: "Late-night code session with a cold drink",
    location: "Cafe Desk",
    category: "Cafe",
  },
  {
    id: "1Q1YZhnfdRHAUnhQJ_tFRP0FcklynGoNg",
    order: 11,
    width: 1080,
    height: 721,
    caption: "Vinyl pressings and vintage radios under string lights",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "17gb2EBVj3vx2DTC_QrFafykvrxLqnPIn",
    order: 12,
    width: 1080,
    height: 1621,
    caption: "Warm red awning glowing into the crowd",
    location: "Articas",
    category: "Night",
  },
  {
    id: "1KeukU2pg8ad68FPVHu2CSMb7_EgOnf-F",
    order: 13,
    width: 1080,
    height: 721,
    caption: "Sage green heritage doors and quiet walls",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "1LBA_yC1xf7o875f5eL09GAr3hGse41Ek",
    order: 14,
    width: 1080,
    height: 1621,
    caption: "Minimal illuminated signage after dark",
    location: "Noke",
    category: "Night",
  },
  {
    id: "1MaSWkhxFV7_b2aV2NThFPzQi72hIWp4K",
    order: 15,
    width: 1080,
    height: 721,
    caption: "Film cameras, transistor radios, and a tiny CRT",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "1-2tcc37UzDxiPtGm2jXiKDu30qC8pohp",
    order: 16,
    width: 1080,
    height: 1920,
    caption: "Layered iced pour on warm timber",
    location: "Cafe Bar",
    category: "Cafe",
  },
  {
    id: "1HQyF6FA5OR2qSP3quRwqkDrD2U1u4o1X",
    order: 17,
    width: 1080,
    height: 721,
    caption: "Quiet red typography beside the curved glass",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "1k5yWSz3qkUEQ4IUYgOjrXylomdyv9bO2",
    order: 18,
    width: 1080,
    height: 1621,
    caption: "Red and cobalt neon washing over the curb",
    location: "Night Street",
    category: "Night",
  },
  {
    id: "1Eo8yv-m6DsbNhtjQ7kzYdhuXyXMbxOPv",
    order: 19,
    width: 1080,
    height: 721,
    caption: "Hi-fi speaker stack and acoustic guitar corner",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "17LM2WPH_xLMxWHXZikm5Te8s-MVxZScO",
    order: 20,
    width: 1080,
    height: 1920,
    caption: "Evening stroll beneath illuminated arches",
    location: "Night Walk",
    category: "Night",
  },
  {
    id: "1CSPyL8CpxdBm-rR25Svd-7xQHJveIhek",
    order: 21,
    width: 1080,
    height: 721,
    caption: "Round coffee sign glowing against the dark",
    location: "Fanaticoffee",
    category: "Night",
  },
  {
    id: "1k3GCKJMdqdBCBayyqL6wjOlDClsWfmMU",
    order: 22,
    width: 1080,
    height: 1621,
    caption: "Neon arcade lights and street mascot at dusk",
    location: "Night Street",
    category: "Night",
  },
  {
    id: "1sCS0jhHqzRWgXHCKQOEgly1EHBRIc6RN",
    order: 23,
    width: 1080,
    height: 721,
    caption: "Wooden counter lined with vintage cassette decks",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "1wvX6rO9BHQtK21IMiOUhE2JU-hcUEXww",
    order: 24,
    width: 1080,
    height: 721,
    caption: "Wall-to-wall classic rock and cinema posters",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "1PHimPWhN5JpAG5gKyB4hcNYmfAbURsl9",
    order: 25,
    width: 1080,
    height: 721,
    caption: "Cream rotary phone waiting in soft shadows",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "1E33xHxb-a2sXnvKmXu9g_4ptdDotVdHj",
    order: 26,
    width: 1080,
    height: 721,
    caption: "Symmetrical vinyls and illustrated wall prints",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "13Eanes9sSQQzW1XyVI9cxxtkL-915XnP",
    order: 27,
    width: 1080,
    height: 721,
    caption: "Turntable desk beneath a monochrome portrait",
    location: "Fanaticoffee",
    category: "Analog",
  },
  {
    id: "14gnjdcrBO93I1eCSQjHbSXGttgoS75QQ",
    order: 28,
    width: 1080,
    height: 721,
    caption: "Unrushed evening corners inside the coffee house",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "171c2jsr88fM3dKFwQXMzvPEaqAdZN5u1",
    order: 29,
    width: 1080,
    height: 721,
    caption: "Framed postcard archive in warm room light",
    location: "Fanaticoffee",
    category: "Cafe",
  },
  {
    id: "1u4wXlllahiIWbLS6jbNCDNEMq-J7jc83",
    order: 30,
    width: 1080,
    height: 721,
    caption: "Have you paid your bill, buddy?",
    location: "Cafe Wall",
    category: "Cafe",
  },
]

export const CURATED_DRIVE_META_MAP = new Map<string, CuratedPhotoMeta>(
  CURATED_DRIVE_PHOTOS.map((item) => [item.id, item]),
)

export const FALLBACK_GALLERY_PHOTOS: GalleryPhoto[] = CURATED_DRIVE_PHOTOS.map((item) => ({
  id: item.id,
  src: buildDriveImageUrl(item.id, 1080),
  fullSrc: buildDriveImageUrl(item.id, 2200),
  width: item.width,
  height: item.height,
  caption: item.caption,
  location: item.location,
  category: item.category,
}))
