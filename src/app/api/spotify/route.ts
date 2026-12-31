import { NextResponse } from "next/server"

const DEFAULT_DISCORD_USER_ID = "1418931618466500699"
const DEFAULT_LISTENBRAINZ_USERNAME = "m4ulanash"

const TOKEN_ENDPOINT = "https://accounts.spotify.com/api/token"
const NOW_PLAYING_ENDPOINT = "https://api.spotify.com/v1/me/player/currently-playing"
const TOP_SHORT_ENDPOINT = "https://api.spotify.com/v1/me/top/tracks?time_range=short_term&limit=20"
const RECENTLY_PLAYED_ENDPOINT = "https://api.spotify.com/v1/me/player/recently-played?limit=15"

export type SpotifyTrackSource = "now-playing" | "top-track" | "recent"

export interface LiveSpotifyTrack {
  id: string
  title: string
  artist: string
  album: string
  year: string
  catalogNo: string
  spotifyUrl: string
  coverUrl: string
  previewUrl: string
  source: SpotifyTrackSource
  timestamps?: { start: number; end: number }
}

interface LanyardResponse {
  success?: boolean
  data?: {
    listening_to_spotify?: boolean
    spotify?: {
      track_id?: string
      song?: string
      artist?: string
      album?: string
      album_art_url?: string
      timestamps?: { start?: number; end?: number }
    } | null
  }
}

interface ListenBrainzRecording {
  track_name?: string
  artist_name?: string
  release_name?: string
  recording_mbid?: string
  listen_count?: number
}

interface ListenBrainzListen {
  track_metadata?: {
    track_name?: string
    artist_name?: string
    release_name?: string
    additional_info?: {
      spotify_id?: string
      origin_url?: string
      recording_mbid?: string
    }
  }
}

interface SpotifyApiTrack {
  id: string
  name: string
  preview_url?: string | null
  external_urls?: { spotify?: string }
  artists?: { name: string }[]
  album?: {
    name?: string
    release_date?: string
    images?: { url: string; width?: number }[]
  }
}

// Fast in-memory server caches
let cachedSpotifyToken: { value: string; expiresAt: number } | null = null
const embedPreviewCache = new Map<string, string>()
const itunesMetaCache = new Map<
  string,
  { coverUrl: string; previewUrl: string; year: string } | null
>()

function makeCatalogNo(artist: string, idx: number): string {
  const letters = artist
    .replace(/[^A-Za-z\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 4)
  const prefix =
    letters.length >= 2
      ? letters
      : artist.replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "SPT"
  return `${prefix}-${String(idx + 1).padStart(2, "0")}`
}

function trackKey(title: string, artist: string): string {
  return `${title.toLowerCase().trim()}::${artist.split(",")[0].toLowerCase().trim()}`
}

async function resolvePreviewFromSpotifyEmbed(trackId: string): Promise<string> {
  if (!trackId) return ""
  const cached = embedPreviewCache.get(trackId)
  if (cached !== undefined) return cached

  try {
    const res = await fetch(`https://open.spotify.com/embed/track/${trackId}`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
      },
      next: { revalidate: 86400 },
    })
    if (!res.ok) {
      embedPreviewCache.set(trackId, "")
      return ""
    }
    const html = await res.text()
    const match = html.match(/"audioPreview"\s*:\s*\{\s*"url"\s*:\s*"([^"]+)"/)
    const url = match?.[1] ? match[1].replace(/\\u002F/g, "/") : ""
    embedPreviewCache.set(trackId, url)
    return url
  } catch {
    return ""
  }
}

async function resolveItunesMetadata(
  title: string,
  artist: string,
): Promise<{ coverUrl: string; previewUrl: string; year: string } | null> {
  const key = trackKey(title, artist)
  if (itunesMetaCache.has(key)) {
    return itunesMetaCache.get(key) ?? null
  }
  try {
    const q = encodeURIComponent(`${title} ${artist.split(",")[0]}`)
    const res = await fetch(
      `https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=1`,
      { next: { revalidate: 86400 } },
    )
    if (!res.ok) {
      itunesMetaCache.set(key, null)
      return null
    }
    const data = (await res.json()) as {
      results?: { artworkUrl100?: string; previewUrl?: string; releaseDate?: string }[]
    }
    const hit = data.results?.[0]
    if (!hit?.artworkUrl100) {
      itunesMetaCache.set(key, null)
      return null
    }
    const meta = {
      coverUrl: hit.artworkUrl100.replace("100x100bb", "600x600bb"),
      previewUrl: hit.previewUrl || "",
      year: hit.releaseDate?.slice(0, 4) || "2026",
    }
    itunesMetaCache.set(key, meta)
    return meta
  } catch {
    return null
  }
}

/** 1. Real-Time "Now Playing" from Discord Lanyard (100% Free, works on Spotify Free & Premium!) */
async function fetchLanyardNowPlaying(discordUserId: string): Promise<LiveSpotifyTrack | null> {
  if (!discordUserId) return null
  try {
    const res = await fetch(`https://api.lanyard.rest/v1/users/${discordUserId}`, {
      cache: "no-store",
    })
    if (!res.ok) return null
    const json = (await res.json()) as LanyardResponse
    const sp = json?.data?.spotify
    if (!json?.success || !json?.data?.listening_to_spotify || !sp?.song) {
      return null
    }

    const artist = (sp.artist || "Unknown Artist").replace(/;\s*/g, ", ")
    const trackId = sp.track_id || ""
    let previewUrl = trackId ? await resolvePreviewFromSpotifyEmbed(trackId) : ""
    let year = "LIVE"

    if (!previewUrl) {
      const itunes = await resolveItunesMetadata(sp.song, artist)
      if (itunes?.previewUrl) previewUrl = itunes.previewUrl
      if (itunes?.year) year = itunes.year
    }

    return {
      id: trackId || `lanyard-${sp.song}-${artist}`,
      title: sp.song,
      artist,
      album: sp.album || sp.song,
      year,
      catalogNo: makeCatalogNo(artist, 0),
      spotifyUrl: trackId
        ? `https://open.spotify.com/track/${trackId}`
        : `https://open.spotify.com/search/${encodeURIComponent(`${sp.song} ${artist}`)}`,
      coverUrl: sp.album_art_url || "",
      previewUrl,
      source: "now-playing",
      timestamps:
        sp.timestamps?.start && sp.timestamps?.end
          ? { start: sp.timestamps.start, end: sp.timestamps.end }
          : undefined,
    }
  } catch {
    return null
  }
}

/** 2. Free Forever Top Tracks & Recent Listens from ListenBrainz (no Pro / no API key required!) */
async function fetchListenBrainzTracks(username: string): Promise<LiveSpotifyTrack[]> {
  if (!username) return []

  const encUser = encodeURIComponent(username)
  const [monthRes, allTimeRes, recentRes] = await Promise.allSettled([
    fetch(`https://api.listenbrainz.org/1/stats/user/${encUser}/recordings?range=month&count=15`, {
      next: { revalidate: 300 },
    }),
    fetch(`https://api.listenbrainz.org/1/stats/user/${encUser}/recordings?range=all_time&count=15`, {
      next: { revalidate: 600 },
    }),
    fetch(`https://api.listenbrainz.org/1/user/${encUser}/listens?count=18`, {
      cache: "no-store",
    }),
  ])

  interface RawCandidate {
    title: string
    artist: string
    album: string
    spotifyId: string
    source: SpotifyTrackSource
  }

  const seen = new Set<string>()
  const candidates: RawCandidate[] = []

  const pushCandidate = (c: RawCandidate) => {
    if (!c.title || !c.artist) return
    const k = trackKey(c.title, c.artist)
    if (seen.has(k)) return
    seen.add(k)
    candidates.push(c)
  }

  for (const res of [monthRes, allTimeRes]) {
    if (res.status === "fulfilled" && res.value.ok) {
      try {
        const json = (await res.value.json()) as {
          payload?: { recordings?: ListenBrainzRecording[] }
        }
        for (const rec of json?.payload?.recordings ?? []) {
          if (candidates.length >= 16) break
          pushCandidate({
            title: rec.track_name || "",
            artist: rec.artist_name || "",
            album: rec.release_name || rec.track_name || "",
            spotifyId: "",
            source: "top-track",
          })
        }
      } catch {
        // ignore
      }
    }
  }

  if (recentRes.status === "fulfilled" && recentRes.value.ok) {
    try {
      const json = (await recentRes.value.json()) as {
        payload?: { listens?: ListenBrainzListen[] }
      }
      for (const l of json?.payload?.listens ?? []) {
        if (candidates.length >= 18) break
        const m = l.track_metadata
        const spUrl = m?.additional_info?.spotify_id || m?.additional_info?.origin_url || ""
        const spMatch = spUrl.match(/track\/([A-Za-z0-9]+)/)
        pushCandidate({
          title: m?.track_name || "",
          artist: m?.artist_name || "",
          album: m?.release_name || m?.track_name || "",
          spotifyId: spMatch?.[1] || "",
          source: "recent",
        })
      }
    } catch {
      // ignore
    }
  }

  if (candidates.length === 0) return []

  // Enrich up to 14 candidates in parallel with HD artwork + audio preview
  const enriched = await Promise.all(
    candidates.slice(0, 14).map(async (c, idx): Promise<LiveSpotifyTrack | null> => {
      const [meta, embedPreview] = await Promise.all([
        resolveItunesMetadata(c.title, c.artist),
        c.spotifyId ? resolvePreviewFromSpotifyEmbed(c.spotifyId) : Promise.resolve(""),
      ])
      if (!meta?.coverUrl) return null

      return {
        id: c.spotifyId || `lb-${idx}-${trackKey(c.title, c.artist)}`,
        title: c.title,
        artist: c.artist,
        album: c.album,
        year: meta.year,
        catalogNo: makeCatalogNo(c.artist, idx),
        spotifyUrl: c.spotifyId
          ? `https://open.spotify.com/track/${c.spotifyId}`
          : `https://open.spotify.com/search/${encodeURIComponent(`${c.title} ${c.artist}`)}`,
        coverUrl: meta.coverUrl,
        previewUrl: embedPreview || meta.previewUrl,
        source: c.source,
      }
    }),
  )

  return enriched.filter((t): t is LiveSpotifyTrack => Boolean(t))
}

/** 3. Optional Official Spotify Web API (automatically activates if owner has Spotify Premium) */
async function fetchSpotifyWebApi(): Promise<{
  isPlayingNow: boolean
  nowPlayingId: string | null
  tracks: LiveSpotifyTrack[]
} | null> {
  const clientId = process.env.SPOTIFY_CLIENT_ID
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN
  if (!clientId || !clientSecret || !refreshToken) return null

  let accessToken = cachedSpotifyToken && Date.now() < cachedSpotifyToken.expiresAt
    ? cachedSpotifyToken.value
    : null

  if (!accessToken) {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64")
    const res = await fetch(TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basic}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refreshToken,
      }),
      cache: "no-store",
    })
    if (!res.ok) return null
    const data = (await res.json()) as { access_token?: string; expires_in?: number }
    if (!data.access_token) return null
    accessToken = data.access_token
    cachedSpotifyToken = {
      value: accessToken,
      expiresAt: Date.now() + Math.max(60, (data.expires_in ?? 3600) - 120) * 1000,
    }
  }

  const headers = { Authorization: `Bearer ${accessToken}` }
  const [nowRes, topRes, recentRes] = await Promise.allSettled([
    fetch(NOW_PLAYING_ENDPOINT, { headers, cache: "no-store" }),
    fetch(TOP_SHORT_ENDPOINT, { headers, cache: "no-store" }),
    fetch(RECENTLY_PLAYED_ENDPOINT, { headers, cache: "no-store" }),
  ])

  let isPlayingNow = false
  let nowPlayingId: string | null = null
  const seen = new Set<string>()
  const collected: LiveSpotifyTrack[] = []

  const add = (raw: SpotifyApiTrack | undefined, source: SpotifyTrackSource) => {
    if (!raw?.id || !raw?.name || seen.has(raw.id)) return
    const coverUrl = raw.album?.images?.[1]?.url || raw.album?.images?.[0]?.url || ""
    if (!coverUrl) return
    const artist = raw.artists?.map((a) => a.name).join(", ") || "Unknown Artist"
    seen.add(raw.id)
    collected.push({
      id: raw.id,
      title: raw.name,
      artist,
      album: raw.album?.name || raw.name,
      year: raw.album?.release_date?.slice(0, 4) || "2026",
      catalogNo: makeCatalogNo(artist, collected.length),
      spotifyUrl: raw.external_urls?.spotify || `https://open.spotify.com/track/${raw.id}`,
      coverUrl,
      previewUrl: raw.preview_url || "",
      source,
    })
  }

  if (nowRes.status === "fulfilled" && nowRes.value.status === 200) {
    try {
      const d = (await nowRes.value.json()) as { is_playing?: boolean; item?: SpotifyApiTrack }
      if (d?.item?.id) {
        isPlayingNow = Boolean(d.is_playing)
        nowPlayingId = d.item.id
        add(d.item, "now-playing")
      }
    } catch {
      // ignore
    }
  }
  if (topRes.status === "fulfilled" && topRes.value.ok) {
    try {
      const d = (await topRes.value.json()) as { items?: SpotifyApiTrack[] }
      for (const item of d.items ?? []) add(item, "top-track")
    } catch {
      // ignore
    }
  }
  if (recentRes.status === "fulfilled" && recentRes.value.ok) {
    try {
      const d = (await recentRes.value.json()) as { items?: { track?: SpotifyApiTrack }[] }
      for (const entry of d.items ?? []) add(entry.track, "recent")
    } catch {
      // ignore
    }
  }

  if (collected.length === 0) return null

  const missing = collected.filter((t) => !t.previewUrl).slice(0, 10)
  await Promise.allSettled(
    missing.map(async (t) => {
      const url = await resolvePreviewFromSpotifyEmbed(t.id)
      if (url) t.previewUrl = url
    }),
  )

  return { isPlayingNow, nowPlayingId, tracks: collected }
}

export async function GET() {
  const discordUserId = process.env.DISCORD_USER_ID || DEFAULT_DISCORD_USER_ID
  const listenBrainzUser = process.env.LISTENBRAINZ_USERNAME || DEFAULT_LISTENBRAINZ_USERNAME

  const [lanyardTrack, lbTracks, spotifyApi] = await Promise.all([
    fetchLanyardNowPlaying(discordUserId),
    fetchListenBrainzTracks(listenBrainzUser),
    fetchSpotifyWebApi(),
  ])

  const seen = new Set<string>()
  const merged: LiveSpotifyTrack[] = []
  let isPlayingNow = false
  let nowPlayingId: string | null = null

  const pushUnique = (t: LiveSpotifyTrack | null | undefined) => {
    if (!t || !t.title || !t.coverUrl) return
    const k = trackKey(t.title, t.artist)
    if (seen.has(k)) return
    seen.add(k)
    merged.push(t)
  }

  // Priority 1: Live Now Playing (Discord Lanyard works on Spotify Free & Premium!)
  if (lanyardTrack) {
    isPlayingNow = true
    nowPlayingId = lanyardTrack.id
    pushUnique(lanyardTrack)
  } else if (spotifyApi?.isPlayingNow && spotifyApi.nowPlayingId) {
    isPlayingNow = true
    nowPlayingId = spotifyApi.nowPlayingId
  }

  // Priority 2: Official Spotify Web API tracks (if Premium active)
  if (spotifyApi?.tracks) {
    for (const t of spotifyApi.tracks) pushUnique(t)
  }

  // Priority 3: ListenBrainz Top Tracks & Recent Listens (100% Free Forever!)
  for (const t of lbTracks) pushUnique(t)

  const hasTopSource = merged.some((t) => t.source === "top-track" || t.source === "recent")

  return NextResponse.json(
    {
      configured: Boolean(discordUserId || listenBrainzUser),
      isPlayingNow,
      nowPlayingId,
      hasTopSource,
      tracks: merged,
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  )
}
