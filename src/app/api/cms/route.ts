import { NextResponse } from "next/server"
import { getCmsData } from "@/lib/cms/storage"

export async function GET() {
  const data = await getCmsData()
  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120",
    },
  })
}
