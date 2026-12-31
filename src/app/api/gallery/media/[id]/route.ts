import { NextResponse } from "next/server"
import { getMediaBlob } from "@/lib/cms/media"

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const media = await getMediaBlob(id)

  if (!media) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 })
  }

  const body = media.bytes.buffer.slice(
    media.bytes.byteOffset,
    media.bytes.byteOffset + media.bytes.byteLength,
  ) as ArrayBuffer

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": media.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  })
}
