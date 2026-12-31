import { NextResponse } from "next/server"
import { isAdminAuthenticated } from "@/lib/cms/auth"
import { getLiveDriveGallery } from "@/lib/drive-gallery"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const refresh = searchParams.get("refresh") === "1"
  const wantHidden = searchParams.get("includeHidden") === "1"
  const includeHidden = wantHidden ? await isAdminAuthenticated() : false

  const payload = await getLiveDriveGallery({
    bypassCache: refresh || includeHidden,
    includeHidden,
  })

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control":
        refresh || includeHidden
          ? "no-store"
          : "public, s-maxage=60, stale-while-revalidate=300",
    },
  })
}
