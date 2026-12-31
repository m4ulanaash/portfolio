import { NextRequest, NextResponse } from "next/server"

const ytCache = new Map<string, string[]>()

async function searchYoutubeVideoIds(title: string, artist: string): Promise<string[]> {
  const key = `${title.toLowerCase().trim()}::${artist.toLowerCase().trim()}`
  const cached = ytCache.get(key)
  if (cached) return cached

  const primaryArtist = artist.split(",")[0]?.trim() || artist.trim()
  const query = `${title} ${primaryArtist} official audio`
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
      next: { revalidate: 86400 },
    })

    if (!res.ok) return []
    const html = await res.text()

    // Extract real videoRenderer videoIds in YouTube relevance order (skips Shorts/ads/playlists)
    const ids: string[] = []
    const seen = new Set<string>()
    const rendererRe = /"videoRenderer":\{"videoId":"([A-Za-z0-9_-]{11})"/g
    let m: RegExpExecArray | null
    while ((m = rendererRe.exec(html)) !== null) {
      const id = m[1]
      if (!seen.has(id)) {
        seen.add(id)
        ids.push(id)
        if (ids.length >= 4) break
      }
    }

    // Fallback generic match if YouTube layout slightly differs
    if (ids.length === 0) {
      const fallbackRe = /"videoId":"([A-Za-z0-9_-]{11})"/g
      while ((m = fallbackRe.exec(html)) !== null) {
        const id = m[1]
        if (!seen.has(id)) {
          seen.add(id)
          ids.push(id)
          if (ids.length >= 4) break
        }
      }
    }

    if (ids.length > 0) {
      ytCache.set(key, ids)
    }
    return ids
  } catch {
    return []
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const title = searchParams.get("title")?.trim() || ""
  const artist = searchParams.get("artist")?.trim() || ""

  if (!title) {
    return NextResponse.json({ videoIds: [] }, { status: 400 })
  }

  const videoIds = await searchYoutubeVideoIds(title, artist)
  return NextResponse.json(
    { videoIds },
    {
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  )
}
