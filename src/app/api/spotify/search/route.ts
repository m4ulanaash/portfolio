import { NextRequest, NextResponse } from "next/server"

export interface SpotifySearchResult {
  id: string
  title: string
  artist: string
  album: string
  year: string
  coverUrl: string
  previewUrl: string
  spotifyUrl: string
}

interface ItunesTrack {
  trackId?: number
  trackName?: string
  artistName?: string
  collectionName?: string
  releaseDate?: string
  artworkUrl100?: string
  previewUrl?: string
}

function upgradeArtwork(url?: string): string {
  if (!url) return ""
  return url.replace(/\/\d+x\d+bb\./i, "/600x600bb.")
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const q = searchParams.get("q")?.trim() || ""

  if (q.length < 1) {
    return NextResponse.json({ results: [] }, { status: 200 })
  }

  try {
    const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=10&country=ID`
    const res = await fetch(itunesUrl, {
      headers: { Accept: "application/json" },
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return NextResponse.json({ results: [] }, { status: 200 })
    }

    const data = (await res.json()) as { results?: ItunesTrack[] }
    const raw = Array.isArray(data.results) ? data.results : []

    const seen = new Set<string>()
    const results: SpotifySearchResult[] = []

    for (const item of raw) {
      const title = item.trackName?.trim()
      const artist = item.artistName?.trim()
      if (!title || !artist) continue

      const dedupeKey = `${title.toLowerCase()}::${artist.toLowerCase()}`
      if (seen.has(dedupeKey)) continue
      seen.add(dedupeKey)

      const album = item.collectionName?.trim() || title
      const year = item.releaseDate ? item.releaseDate.slice(0, 4) : "2026"
      const coverUrl = upgradeArtwork(item.artworkUrl100)
      if (!coverUrl) continue

      results.push({
        id: `search-${item.trackId ?? `${results.length}-${Date.now()}`}`,
        title,
        artist,
        album,
        year,
        coverUrl,
        previewUrl: item.previewUrl || "",
        spotifyUrl: `https://open.spotify.com/search/${encodeURIComponent(`${title} ${artist}`)}`,
      })

      if (results.length >= 8) break
    }

    return NextResponse.json(
      { results },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    )
  } catch {
    return NextResponse.json({ results: [] }, { status: 200 })
  }
}
