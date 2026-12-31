"use client"

import * as React from "react"
import { siSpotify } from "simple-icons"
import {
  ArrowUpRight,
  Loader2,
  Pause,
  Play,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react"
import type { LiveSpotifyTrack, SpotifyTrackSource } from "@/app/api/spotify/route"
import type { SpotifySearchResult } from "@/app/api/spotify/search/route"

interface DiscLighting {
  rimPrimary: string
  rimSecondary: string
  keyTint: string
  bloomPrimary: string
  bloomSecondary: string
  holoA: string
  holoB: string
  holoC: string
  edgeGlow: string
}

interface OpticalTrack {
  id?: string
  title: string
  artist: string
  album: string
  year: string
  catalogNo: string
  spotifyUrl: string
  coverUrl: string
  /** Official Spotify MP3 audio stream */
  previewUrl: string
  /** Lighting palette calibrated directly from the actual album cover pixels */
  lighting: DiscLighting
  source?: SpotifyTrackSource | "playlist"
  timestamps?: { start: number; end: number }
}

interface SpotifyPlaylist {
  id: string
  label: string
  spotifyUrl: string
  tracks: OpticalTrack[]
}

// Helper lighting palettes calibrated from actual album cover RGB values
const LIGHT_MONO_SILVER: DiscLighting = {
  rimPrimary: "#f4f3ef",
  rimSecondary: "#b8aea6",
  keyTint: "rgba(244, 243, 239, 0.86)",
  bloomPrimary: "rgba(235, 232, 226, 0.34)",
  bloomSecondary: "rgba(184, 174, 166, 0.28)",
  holoA: "rgba(255, 255, 255, 0.56)",
  holoB: "rgba(212, 212, 220, 0.45)",
  holoC: "rgba(190, 178, 168, 0.42)",
  edgeGlow: "rgba(236, 234, 228, 0.74)",
}

const LIGHT_CRIMSON_GOTH: DiscLighting = {
  rimPrimary: "#e11d48",
  rimSecondary: "#f8fafc",
  keyTint: "rgba(254, 226, 226, 0.82)",
  bloomPrimary: "rgba(220, 38, 38, 0.46)",
  bloomSecondary: "rgba(248, 250, 252, 0.22)",
  holoA: "rgba(239, 68, 68, 0.62)",
  holoB: "rgba(255, 255, 255, 0.45)",
  holoC: "rgba(153, 27, 27, 0.58)",
  edgeGlow: "rgba(225, 29, 72, 0.82)",
}

const LIGHT_SCARLET_ROSE: DiscLighting = {
  rimPrimary: "#ff1744",
  rimSecondary: "#ff6b9d",
  keyTint: "rgba(255, 228, 236, 0.86)",
  bloomPrimary: "rgba(237, 0, 26, 0.48)",
  bloomSecondary: "rgba(255, 92, 141, 0.36)",
  holoA: "rgba(255, 23, 68, 0.66)",
  holoB: "rgba(255, 118, 165, 0.55)",
  holoC: "rgba(192, 69, 87, 0.5)",
  edgeGlow: "rgba(255, 36, 86, 0.88)",
}

const LIGHT_MOLTEN_EMBER: DiscLighting = {
  rimPrimary: "#ea580c",
  rimSecondary: "#dc2626",
  keyTint: "rgba(255, 237, 213, 0.82)",
  bloomPrimary: "rgba(200, 67, 34, 0.5)",
  bloomSecondary: "rgba(234, 88, 12, 0.34)",
  holoA: "rgba(249, 115, 22, 0.64)",
  holoB: "rgba(220, 38, 38, 0.56)",
  holoC: "rgba(251, 191, 36, 0.42)",
  edgeGlow: "rgba(234, 88, 12, 0.85)",
}

const LIGHT_OCEAN_SLATE: DiscLighting = {
  rimPrimary: "#38bdf8",
  rimSecondary: "#0284c7",
  keyTint: "rgba(224, 242, 254, 0.86)",
  bloomPrimary: "rgba(30, 118, 180, 0.48)",
  bloomSecondary: "rgba(56, 189, 248, 0.32)",
  holoA: "rgba(56, 189, 248, 0.62)",
  holoB: "rgba(186, 230, 253, 0.5)",
  holoC: "rgba(14, 116, 144, 0.5)",
  edgeGlow: "rgba(56, 189, 248, 0.82)",
}

const LIGHT_STEEL_BLUE: DiscLighting = {
  rimPrimary: "#93c5fd",
  rimSecondary: "#64748b",
  keyTint: "rgba(226, 232, 240, 0.86)",
  bloomPrimary: "rgba(71, 85, 105, 0.46)",
  bloomSecondary: "rgba(147, 197, 253, 0.32)",
  holoA: "rgba(147, 197, 253, 0.58)",
  holoB: "rgba(226, 232, 240, 0.48)",
  holoC: "rgba(59, 130, 246, 0.46)",
  edgeGlow: "rgba(147, 197, 253, 0.78)",
}

const LIGHT_COBALT_POP: DiscLighting = {
  rimPrimary: "#3b82f6",
  rimSecondary: "#f472b6",
  keyTint: "rgba(219, 234, 254, 0.88)",
  bloomPrimary: "rgba(0, 104, 184, 0.48)",
  bloomSecondary: "rgba(244, 114, 182, 0.32)",
  holoA: "rgba(96, 165, 250, 0.65)",
  holoB: "rgba(244, 114, 182, 0.52)",
  holoC: "rgba(255, 255, 255, 0.45)",
  edgeGlow: "rgba(59, 130, 246, 0.86)",
}

// All 4 of Maulana's real public Spotify playlists (@m4ulanash) with official Spotify audio previews
const SPOTIFY_PLAYLISTS: SpotifyPlaylist[] = [
  {
    id: "rock",
    label: "☠️",
    spotifyUrl: "https://open.spotify.com/playlist/2VVsYWSc4aRF1p244kKJtA",
    tracks: [
      {
        title: "Famous Last Words",
        artist: "My Chemical Romance",
        album: "The Black Parade",
        year: "2006",
        catalogNo: "MCR-TBP-13",
        spotifyUrl: "https://open.spotify.com/track/2d6m2F4I7wCuAKtSsdhh83",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02663b6ce496144fa5c3670ac0",
        previewUrl:
          "https://p.scdn.co/mp3-preview/0fdf3bbd2c7a04e19c22b6d2e972c6f298812132",
        lighting: LIGHT_MONO_SILVER,
      },
      {
        title: "LosT",
        artist: "Bring Me The Horizon",
        album: "POST HUMAN: NeX GEn",
        year: "2024",
        catalogNo: "BMTH-NG-03",
        spotifyUrl: "https://open.spotify.com/track/5BgnL6gHauuvxe4Ok6W1aC",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e023a49710858cfdb5dd1b340bd",
        previewUrl:
          "https://p.scdn.co/mp3-preview/0cbd1ae932f80914239f4a5db296a29f12334299",
        lighting: LIGHT_SCARLET_ROSE,
      },
      {
        title: "Nowhere To Go",
        artist: "Bad Omens",
        album: "THE DEATH OF PEACE OF MIND",
        year: "2022",
        catalogNo: "BO-DPOM-05",
        spotifyUrl: "https://open.spotify.com/track/4TzGD5Pryq8DTjv5QRuJaW",
        coverUrl:
          "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02e5f6f7ec99735d7b870f18ae",
        previewUrl:
          "https://p.scdn.co/mp3-preview/ba61afc3cf965b2c8ad49f4fc710d161972fabd1",
        lighting: LIGHT_MOLTEN_EMBER,
      },
      {
        title: "Helena",
        artist: "My Chemical Romance",
        album: "Three Cheers for Sweet Revenge",
        year: "2004",
        catalogNo: "MCR-TC-01",
        spotifyUrl: "https://open.spotify.com/track/5dTHtzHFPyi8TlTtzoz1J9",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02cab7ae4868e9f9ce6bdfdf43",
        previewUrl:
          "https://p.scdn.co/mp3-preview/647498327cb13c79d81b76492d63cb71be579eac",
        lighting: LIGHT_CRIMSON_GOTH,
      },
      {
        title: "Kingslayer (feat. BABYMETAL)",
        artist: "Bring Me The Horizon",
        album: "POST HUMAN: SURVIVAL HORROR",
        year: "2020",
        catalogNo: "BMTH-SH-06",
        spotifyUrl: "https://open.spotify.com/track/7CAbF0By0Fpnbiu6Xn5ZF7",
        coverUrl:
          "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e025149c948fde506624246a684",
        previewUrl:
          "https://p.scdn.co/mp3-preview/b193862ab3411b2340e4272a197e67e57711ff14",
        lighting: LIGHT_MOLTEN_EMBER,
      },
    ],
  },
  {
    id: "goks",
    label: "Goks",
    spotifyUrl: "https://open.spotify.com/playlist/41z277Bn7YBrX9vgi2QWu8",
    tracks: [
      {
        title: "Nina",
        artist: ".Feast",
        album: "Membangun & Menghancurkan",
        year: "2024",
        catalogNo: "FEAST-MM-01",
        spotifyUrl: "https://open.spotify.com/track/1zFaLYA10ImwEejge3F5nm",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e0239695d4c16489cdf60bef536",
        previewUrl:
          "https://p.scdn.co/mp3-preview/66bb1ca58e670373f4aff7878fe5ed2485e2e439",
        lighting: LIGHT_MONO_SILVER,
      },
      {
        title: "Kita Ke Sana",
        artist: "Hindia",
        album: "Lagipula Hidup Akan Berakhir",
        year: "2023",
        catalogNo: "HND-LHAB-04",
        spotifyUrl: "https://open.spotify.com/track/5DqSZFvWvSWg5eyCDi0CuW",
        coverUrl:
          "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0249bdf0e981cbba25d48b44e0",
        previewUrl:
          "https://p.scdn.co/mp3-preview/a9b9b10156edad7d6f72c467fb941a940e7a3478",
        lighting: LIGHT_OCEAN_SLATE,
      },
      {
        title: "Kini Mereka Tahu",
        artist: "Bernadya",
        album: "Sialnya, Hidup Harus Tetap Berjalan",
        year: "2024",
        catalogNo: "BRN-SHHT-03",
        spotifyUrl: "https://open.spotify.com/track/0UFYW8XaNvO6K8yZLMHPkB",
        coverUrl:
          "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e0227693aaf059002bba3a7655a",
        previewUrl:
          "https://p.scdn.co/mp3-preview/f7ded44e9ea8ac1e89b1b36138d98d5b391e6fbf",
        lighting: LIGHT_STEEL_BLUE,
      },
      {
        title: "Cincin",
        artist: "Hindia",
        album: "Lagipula Hidup Akan Berakhir",
        year: "2023",
        catalogNo: "HND-LHAB-07",
        spotifyUrl: "https://open.spotify.com/track/7J0isBrUxhIYZVdrBOOlIh",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02d58121433ea3e6c4822ac494",
        previewUrl:
          "https://p.scdn.co/mp3-preview/3be9c68f555ddd759550796c9bc61db14f84e711",
        lighting: LIGHT_OCEAN_SLATE,
      },
    ],
  },
  {
    id: "no3",
    label: "No.3",
    spotifyUrl: "https://open.spotify.com/playlist/04ymucK45x8CXt7pKrj3sG",
    tracks: [
      {
        title: "Like That",
        artist: "Future, Metro Boomin, Kendrick Lamar",
        album: "WE DON'T TRUST YOU",
        year: "2024",
        catalogNo: "WDTY-06",
        spotifyUrl: "https://open.spotify.com/track/2tudvzsrR56uom6smgOcSf",
        coverUrl:
          "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02cec3fc072352b5f4f637d9fa",
        previewUrl:
          "https://p.scdn.co/mp3-preview/47d05511b21d4fdbd8846fb491bb120e1777c0c7",
        lighting: LIGHT_SCARLET_ROSE,
      },
      {
        title: "Not Like Us",
        artist: "Kendrick Lamar",
        album: "Not Like Us",
        year: "2024",
        catalogNo: "PG-NLU-01",
        spotifyUrl: "https://open.spotify.com/track/6AI3ezQ4o3HUoP6Dhudph3",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e021ea0c62b2339cbf493a999ad",
        previewUrl:
          "https://p.scdn.co/mp3-preview/821def30e24f965adb480145744e4ed2a0f37903",
        lighting: LIGHT_STEEL_BLUE,
      },
      {
        title: "euphoria",
        artist: "Kendrick Lamar",
        album: "euphoria",
        year: "2024",
        catalogNo: "PG-EUP-01",
        spotifyUrl: "https://open.spotify.com/track/77DRzu7ERs0TX3roZcre7Q",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02bdc727cfc07ddbabf925bb2f",
        previewUrl:
          "https://p.scdn.co/mp3-preview/387a45e913fe7fe533d5a41f52b73c1299781676",
        lighting: LIGHT_MONO_SILVER,
      },
      {
        title: "meet the grahams",
        artist: "Kendrick Lamar",
        album: "meet the grahams",
        year: "2024",
        catalogNo: "PG-MTG-01",
        spotifyUrl: "https://open.spotify.com/track/4S8PxReB1UiDR2F5x1lyIR",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02ba8b74f6b8523c328be1bdd2",
        previewUrl:
          "https://p.scdn.co/mp3-preview/3d21001480809fab1243caa09c2d328880f7024c",
        lighting: LIGHT_MONO_SILVER,
      },
    ],
  },
  {
    id: "ya",
    label: "ყα",
    spotifyUrl: "https://open.spotify.com/playlist/3pSwvYx0csPfrAYYnbt3qA",
    tracks: [
      {
        title: "Smart",
        artist: "LE SSERAFIM",
        album: "EASY",
        year: "2024",
        catalogNo: "LSRF-EZ-04",
        spotifyUrl: "https://open.spotify.com/track/4lR8sYGMGZPvthF2yUfo7T",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02d17ea5fa9f991aa284c862a7",
        previewUrl:
          "https://p.scdn.co/mp3-preview/6b8e91fde7c3b949842efdafec388556420537de",
        lighting: LIGHT_MONO_SILVER,
      },
      {
        title: "Super Shy",
        artist: "NewJeans",
        album: "Get Up",
        year: "2023",
        catalogNo: "NJ-GU-02",
        spotifyUrl: "https://open.spotify.com/track/5sdQOyqq2IDhvmx2lHOpwd",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e023d98a0ae7c78a3a9babaf8af",
        previewUrl:
          "https://p.scdn.co/mp3-preview/dab062e2cc708a2680ce84953a3581c5a679a230",
        lighting: LIGHT_COBALT_POP,
      },
      {
        title: "Ditto",
        artist: "NewJeans",
        album: "OMG",
        year: "2022",
        catalogNo: "NJ-OMG-02",
        spotifyUrl: "https://open.spotify.com/track/3r8RuvgbX9s7ammBn07D3W",
        coverUrl:
          "https://image-cdn-fa.spotifycdn.com/image/ab67616d00001e02edf5b257be1d6593e81bb45f",
        previewUrl:
          "https://p.scdn.co/mp3-preview/4f048713ddfa434539dec7c3cb689f3393353edd",
        lighting: LIGHT_CRIMSON_GOTH,
      },
      {
        title: "Bam Yang Gang",
        artist: "BIBI",
        album: "Bam Yang Gang",
        year: "2024",
        catalogNo: "BIBI-BYG-01",
        spotifyUrl: "https://open.spotify.com/track/5juCu4WFTFRZ2XilopAMTy",
        coverUrl:
          "https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02c5543b3cce74f3edafcc8f59",
        previewUrl:
          "https://p.scdn.co/mp3-preview/e1e14e06762a8f2b94a6f4684801d909c0b25aa0",
        lighting: LIGHT_SCARLET_ROSE,
      },
    ],
  },
]

// Exact 1:1 optical CD circular masks matching 720x810.mp4 proportions
const HOLLOW_DISC_MASK =
  "radial-gradient(circle at center, transparent 0%, transparent 11.4%, black 12%, black 100%)"

const ARTWORK_RING_MASK =
  "radial-gradient(circle at center, transparent 0%, transparent 30.8%, black 31.3%, black 98.2%, transparent 99.2%)"

const FALLBACK_POOL: OpticalTrack[] = SPOTIFY_PLAYLISTS.flatMap((pl) =>
  pl.tracks.map((t, i) => ({
    ...t,
    id: `${pl.id}-${i}`,
    source: "playlist" as const,
  })),
)

const SPOTIFY_PROFILE_URL = "https://open.spotify.com/user/31ksni5igo3atq7boqwfqlrtvhry"
const LANYARD_DISCORD_ID = "1418931618466500699"

function makeClientCatalogNo(artist: string): string {
  const letters = artist
    .replace(/[^A-Za-z\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 4)
  return `${letters.length >= 2 ? letters : "LIVE"}-01`
}

interface YTPlayerInstance {
  loadVideoById: (opts: string | { videoId: string; startSeconds?: number }) => void
  cueVideoById: (opts: string | { videoId: string; startSeconds?: number }) => void
  playVideo: () => void
  pauseVideo: () => void
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void
  getCurrentTime: () => number
  getDuration: () => number
  mute: () => void
  unMute: () => void
  setVolume: (vol: number) => void
  destroy: () => void
}

interface YTNamespace {
  Player: new (
    el: HTMLElement,
    opts: {
      width?: number | string
      height?: number | string
      playerVars?: Record<string, number | string>
      events?: {
        onReady?: (ev: { target: YTPlayerInstance }) => void
        onStateChange?: (ev: { data: number; target: YTPlayerInstance }) => void
        onError?: (ev: { data: number; target: YTPlayerInstance }) => void
      }
    },
  ) => YTPlayerInstance
  PlayerState: {
    UNSTARTED: number
    ENDED: number
    PLAYING: number
    PAUSED: number
    BUFFERING: number
    CUED: number
  }
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("SSR"))
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      if (window.YT?.Player) resolve(window.YT)
    }
    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const s = document.createElement("script")
      s.src = "https://www.youtube.com/iframe_api"
      s.async = true
      document.head.appendChild(s)
    }
  })
  return ytApiPromise
}

const DYNAMIC_PALETTES: DiscLighting[] = [
  LIGHT_SCARLET_ROSE,
  LIGHT_OCEAN_SLATE,
  LIGHT_MOLTEN_EMBER,
  LIGHT_COBALT_POP,
  LIGHT_CRIMSON_GOTH,
  LIGHT_STEEL_BLUE,
  LIGHT_MONO_SILVER,
]

function hashPalette(seed: string): DiscLighting {
  let h = 0
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0
  }
  return DYNAMIC_PALETTES[h % DYNAMIC_PALETTES.length]
}

function rgbToLighting(r: number, g: number, b: number, r2: number, g2: number, b2: number): DiscLighting {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  const boost = (c: number) => clamp(c * 1.18 + 26)
  const pr = boost(r)
  const pg = boost(g)
  const pb = boost(b)
  const sr = boost(r2)
  const sg = boost(g2)
  const sb = boost(b2)
  const toHex = (rr: number, gg: number, bb: number) =>
    `#${[rr, gg, bb].map((n) => n.toString(16).padStart(2, "0")).join("")}`

  return {
    rimPrimary: toHex(pr, pg, pb),
    rimSecondary: toHex(sr, sg, sb),
    keyTint: `rgba(${clamp(pr + 70)}, ${clamp(pg + 70)}, ${clamp(pb + 70)}, 0.86)`,
    bloomPrimary: `rgba(${pr}, ${pg}, ${pb}, 0.48)`,
    bloomSecondary: `rgba(${sr}, ${sg}, ${sb}, 0.34)`,
    holoA: `rgba(${pr}, ${pg}, ${pb}, 0.64)`,
    holoB: `rgba(${sr}, ${sg}, ${sb}, 0.52)`,
    holoC: `rgba(${clamp(255 - pb * 0.4)}, ${clamp(pg + 40)}, ${clamp(pr + 40)}, 0.46)`,
    edgeGlow: `rgba(${pr}, ${pg}, ${pb}, 0.84)`,
  }
}

function shuffleIndices(len: number, excludeIdx = -1): number[] {
  const arr: number[] = []
  for (let i = 0; i < len; i++) {
    if (i !== excludeIdx) arr.push(i)
  }
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

export function SpotifyVinylCard() {
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const discGroupRef = React.useRef<HTMLDivElement | null>(null)
  const sheenRef = React.useRef<HTMLDivElement | null>(null)
  const holoRef = React.useRef<HTMLDivElement | null>(null)
  const hubMirrorRef = React.useRef<HTMLDivElement | null>(null)
  const rimLightRef = React.useRef<HTMLDivElement | null>(null)
  const artFaceRef = React.useRef<HTMLDivElement | null>(null)
  const audioRef = React.useRef<HTMLAudioElement | null>(null)
  const ytHostRef = React.useRef<HTMLDivElement | null>(null)
  const ytPlayerRef = React.useRef<YTPlayerInstance | null>(null)
  const ytReadyRef = React.useRef(false)
  const [ytReadyTick, setYtReadyTick] = React.useState(0)
  const engineRef = React.useRef<"yt" | "preview">("yt")
  const ytCandidatesRef = React.useRef<string[]>([])
  const ytCandidateIdxRef = React.useRef(0)
  const ytReqSeqRef = React.useRef(0)
  const ytClientCacheRef = React.useRef<Map<string, string[]>>(new Map())
  const isNowPlayingLiveRef = React.useRef(false)
  const isMutedRef = React.useRef(false)
  const onTrackEndedRef = React.useRef<() => void>(() => undefined)
  const poolRef = React.useRef<OpticalTrack[]>(FALLBACK_POOL)
  const timestampsRef = React.useRef<{ start: number; end: number } | undefined>(undefined)
  const lastLoadedTrackKeyRef = React.useRef("")
  const preloadedCoversRef = React.useRef<Set<string>>(new Set())
  const prevSpunTrackIdRef = React.useRef<string | null>(null)

  const [pool, setPool] = React.useState<OpticalTrack[]>(FALLBACK_POOL)
  const [liveMode, setLiveMode] = React.useState<"fallback" | "top-tracks" | "now-playing">("fallback")
  const [trackIndex, setTrackIndex] = React.useState(0)
  const [isHydrated, setIsHydrated] = React.useState(false)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [isMuted, setIsMuted] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const [liveProgress, setLiveProgress] = React.useState(0)
  const [extractedLighting, setExtractedLighting] = React.useState<Record<string, DiscLighting>>({})

  // Song search overlay state
  const [searchOpen, setSearchOpen] = React.useState(false)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [searchResults, setSearchResults] = React.useState<SpotifySearchResult[]>([])
  const [searchLoading, setSearchLoading] = React.useState(false)
  const searchOpenRef = React.useRef(false)
  const searchInputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    searchOpenRef.current = searchOpen
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 30)
    }
  }, [searchOpen])

  // Debounced live song search via /api/spotify/search
  React.useEffect(() => {
    if (!searchOpen) return
    const q = searchQuery.trim()
    if (!q) {
      setSearchResults([])
      setSearchLoading(false)
      return
    }

    const controller = new AbortController()
    setSearchLoading(true)
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q)}`, {
          signal: controller.signal,
        })
        if (!res.ok) return
        const data = (await res.json()) as { results?: SpotifySearchResult[] }
        setSearchResults(Array.isArray(data.results) ? data.results : [])
      } catch {
        // ignore abort/network error
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false)
      }
    }, 260)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [searchOpen, searchQuery])

  // Close search overlay with Escape
  React.useEffect(() => {
    if (!searchOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [searchOpen])

  // True Fisher-Yates shuffle bag + history stack so every Next/Auto-Shuffle is random with zero repeats
  const shuffleBagRef = React.useRef<number[]>([])
  const historyRef = React.useRef<number[]>([])
  const hasHydratedShuffleRef = React.useRef(false)
  const lastLiveIdRef = React.useRef<string | null>(null)
  const isPlayingRef = React.useRef(false)
  const liveModeRef = React.useRef(liveMode)
  // Default true: NEVER auto-plays audio until the visitor explicitly clicks Play / taps the CD!
  const userPausedRef = React.useRef(true)
  const currentPreviewRef = React.useRef("")

  const track = pool[trackIndex] ?? pool[0] ?? FALLBACK_POOL[0]
  const activeLighting = (track.id && extractedLighting[track.id]) || track.lighting

  // Spring physics state (kept in ref for zero-jank 60fps rAF updates)
  const phys = React.useRef({
    rx: 22,
    ry: -28,
    rz: -16,
    tx: 0,
    ty: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    vtx: 0,
    vty: 0,
    trx: 22,
    try: -28,
    trz: -16,
    ttx: 0,
    tty: 0,
    hovering: false,
    playing: false,
    lastPointerX: 0,
    lastPointerY: 0,
    hasLastPointer: false,
    phase: 0,
    bloomPrimary: FALLBACK_POOL[0].lighting.bloomPrimary,
    bloomSecondary: FALLBACK_POOL[0].lighting.bloomSecondary,
  })

  const hasCachedLivePoolRef = React.useRef(false)
  const useIsoLayoutEffect =
    typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

  // Hydrate YouTube videoId cache + randomize initial song BEFORE first browser paint (0ms F5 paint!)
  useIsoLayoutEffect(() => {
    if (hasHydratedShuffleRef.current) return
    hasHydratedShuffleRef.current = true

    // Restore cached YouTube videoIds from localStorage so Play/Next has 0ms search delay even after F5!
    try {
      const rawYt = window.localStorage.getItem("m4ulana_yt_cache_v1")
      if (rawYt) {
        const parsedYt = JSON.parse(rawYt) as Record<string, string[]>
        for (const [k, v] of Object.entries(parsedYt)) {
          if (Array.isArray(v) && v.length > 0) ytClientCacheRef.current.set(k, v)
        }
      }
    } catch {
      // ignore
    }

    let startPool = FALLBACK_POOL
    try {
      const raw = window.localStorage.getItem("m4ulana_spotify_pool_v1")
      if (raw) {
        const parsed = JSON.parse(raw) as OpticalTrack[]
        if (Array.isArray(parsed) && parsed.length >= 2) {
          startPool = parsed
          hasCachedLivePoolRef.current = true
          setPool(parsed)
          setLiveMode("top-tracks")
        }
      }
    } catch {
      // ignore storage errors
    }

    let excludeIdx = -1
    try {
      const lastId = window.sessionStorage.getItem("m4ulana_spotify_last_id")
      if (lastId) {
        excludeIdx = startPool.findIndex((t) => (t.id || t.title) === lastId)
      }
    } catch {
      // ignore
    }

    const bag = shuffleIndices(startPool.length, excludeIdx)
    const first = bag.pop() ?? 0
    shuffleBagRef.current = bag
    historyRef.current = [first]
    setTrackIndex(first)
    try {
      const picked = startPool[first]
      if (picked) {
        window.sessionStorage.setItem("m4ulana_spotify_last_id", picked.id || picked.title)
      }
    } catch {
      // ignore
    }
    setIsHydrated(true)
  }, [])

  // Fetch live Currently Playing (Discord Lanyard) + Top Tracks (ListenBrainz / Spotify) from /api/spotify
  React.useEffect(() => {
    let cancelled = false

    const syncLiveSpotify = async (isInitial: boolean) => {
      try {
        const res = await fetch("/api/spotify", { cache: "no-store" })
        if (!res.ok || cancelled) return
        const data = (await res.json()) as {
          configured?: boolean
          isPlayingNow?: boolean
          nowPlayingId?: string | null
          hasTopSource?: boolean
          tracks?: LiveSpotifyTrack[]
        }
        if (cancelled) return

        const incoming = data.tracks ?? []
        if (incoming.length === 0) {
          // If user stopped playing on Spotify, smoothly return from "now-playing" badge to shuffle mix
          if (liveModeRef.current === "now-playing") {
            lastLiveIdRef.current = null
            setLiveMode("fallback")
          }
          return
        }

        const liveConverted: OpticalTrack[] = incoming.map((t) => ({
          id: t.id,
          title: t.title,
          artist: t.artist,
          album: t.album,
          year: t.year,
          catalogNo: t.catalogNo,
          spotifyUrl: t.spotifyUrl,
          coverUrl: t.coverUrl,
          previewUrl: t.previewUrl,
          source: t.source,
          timestamps: t.timestamps,
          lighting: hashPalette(t.id + t.album),
        }))

        // Always keep a rich shuffle pool: merge live/top tracks with Maulana's 4 real playlists (deduped)
        const seenKeys = new Set(
          liveConverted.map((t) => `${t.title.toLowerCase()}::${t.artist.split(",")[0].toLowerCase()}`),
        )
        const mergedPool: OpticalTrack[] = [...liveConverted]
        if (!data.hasTopSource || mergedPool.length < 10) {
          for (const fb of FALLBACK_POOL) {
            const k = `${fb.title.toLowerCase()}::${fb.artist.split(",")[0].toLowerCase()}`
            if (!seenKeys.has(k)) {
              seenKeys.add(k)
              mergedPool.push(fb)
            }
          }
        }

        setPool(mergedPool)
        // Cache live ListenBrainz pool locally so the next F5 starts instantaneously on a random ListenBrainz song!
        try {
          window.localStorage.setItem(
            "m4ulana_spotify_pool_v1",
            JSON.stringify(mergedPool.filter((t) => t.source !== "now-playing").slice(0, 24)),
          )
        } catch {
          // ignore quota errors
        }

        if (data.isPlayingNow && data.nowPlayingId) {
          setLiveMode("now-playing")
          const nowIdx = mergedPool.findIndex((t) => t.id === data.nowPlayingId)
          if (nowIdx >= 0 && (isInitial || lastLiveIdRef.current !== data.nowPlayingId)) {
            lastLiveIdRef.current = data.nowPlayingId
            shuffleBagRef.current = shuffleIndices(mergedPool.length, nowIdx)
            historyRef.current = [nowIdx]
            setTrackIndex(nowIdx)
          }
        } else if (data.hasTopSource) {
          lastLiveIdRef.current = null
          setLiveMode("top-tracks")
          if (isInitial && !hasCachedLivePoolRef.current) {
            let excludeIdx = -1
            try {
              const lastId = window.sessionStorage.getItem("m4ulana_spotify_last_id")
              if (lastId) excludeIdx = mergedPool.findIndex((t) => (t.id || t.title) === lastId)
            } catch {
              // ignore
            }
            const bag = shuffleIndices(mergedPool.length, excludeIdx)
            const first = bag.pop() ?? 0
            shuffleBagRef.current = bag
            historyRef.current = [first]
            setTrackIndex(first)
            try {
              const picked = mergedPool[first]
              if (picked) {
                window.sessionStorage.setItem("m4ulana_spotify_last_id", picked.id || picked.title)
              }
            } catch {
              // ignore
            }
          }
        } else {
          lastLiveIdRef.current = null
          setLiveMode("fallback")
        }
      } catch {
        // Silently stay on Maulana's built-in shuffled playlists
      }
    }

    syncLiveSpotify(true)

    // Instant re-sync whenever returning to the tab + gentle 30s backup poll
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        syncLiveSpotify(false)
      }
    }
    window.addEventListener("focus", onFocusOrVisible)
    document.addEventListener("visibilitychange", onFocusOrVisible)
    const interval = window.setInterval(onFocusOrVisible, 30000)

    // Real-Time Lanyard WebSocket: pushes Spotify play/pause/skip changes in <100ms (zero polling lag!)
    let ws: WebSocket | null = null
    let hbTimer = 0
    let reconnectTimer = 0

    const applyLanyardPresence = (d: {
      listening_to_spotify?: boolean
      spotify?: {
        track_id?: string
        song?: string
        artist?: string
        album?: string
        album_art_url?: string
        timestamps?: { start?: number; end?: number }
      } | null
    }) => {
      if (cancelled) return
      const sp = d?.spotify
      if (d?.listening_to_spotify && sp?.song && sp?.album_art_url) {
        const trackId = sp.track_id || `lanyard-${sp.song}`
        const artist = (sp.artist || "Unknown Artist").replace(/;\s*/g, ", ")
        const liveTrack: OpticalTrack = {
          id: trackId,
          title: sp.song,
          artist,
          album: sp.album || sp.song,
          year: "LIVE",
          catalogNo: makeClientCatalogNo(artist),
          spotifyUrl: sp.track_id
            ? `https://open.spotify.com/track/${sp.track_id}`
            : `https://open.spotify.com/search/${encodeURIComponent(`${sp.song} ${artist}`)}`,
          coverUrl: sp.album_art_url,
          previewUrl: "",
          source: "now-playing",
          timestamps:
            sp.timestamps?.start && sp.timestamps?.end
              ? { start: sp.timestamps.start, end: sp.timestamps.end }
              : undefined,
          lighting: hashPalette(trackId + (sp.album || "")),
        }

        const isNewSong = lastLiveIdRef.current !== trackId || liveModeRef.current !== "now-playing"
        lastLiveIdRef.current = trackId
        setLiveMode("now-playing")
        setPool((prev) => {
          const rest = prev.filter((t) => t.id !== trackId && t.source !== "now-playing")
          return [liveTrack, ...rest]
        })
        if (isNewSong) {
          setTrackIndex(0)
          // Also sync /api/spotify in background to enrich previewUrl
          syncLiveSpotify(false)
        }
      } else if (liveModeRef.current === "now-playing") {
        // User paused/stopped Spotify -> cleanly leave Now Playing and resume Top Shuffle!
        lastLiveIdRef.current = null
        setLiveMode("top-tracks")
        setPool((prev) => {
          const rest = prev.filter((t) => t.source !== "now-playing")
          return rest.length > 0 ? rest : FALLBACK_POOL
        })
        syncLiveSpotify(false)
      }
    }

    const connectLanyardWs = () => {
      if (cancelled || typeof WebSocket === "undefined") return
      try {
        ws = new WebSocket("wss://api.lanyard.rest/socket")
        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data as string) as {
              op: number
              t?: string
              d?: {
                heartbeat_interval?: number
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
            if (msg.op === 1 && msg.d?.heartbeat_interval) {
              ws?.send(JSON.stringify({ op: 2, d: { subscribe_to_id: LANYARD_DISCORD_ID } }))
              window.clearInterval(hbTimer)
              hbTimer = window.setInterval(() => {
                if (ws && ws.readyState === WebSocket.OPEN) {
                  ws.send(JSON.stringify({ op: 3 }))
                }
              }, msg.d.heartbeat_interval)
            } else if (msg.op === 0 && (msg.t === "INIT_STATE" || msg.t === "PRESENCE_UPDATE") && msg.d) {
              applyLanyardPresence(msg.d)
            }
          } catch {
            // ignore malformed frames
          }
        }
        ws.onclose = () => {
          window.clearInterval(hbTimer)
          if (!cancelled) {
            reconnectTimer = window.setTimeout(connectLanyardWs, 5000)
          }
        }
        ws.onerror = () => {
          try {
            ws?.close()
          } catch {
            // ignore
          }
        }
      } catch {
        // ignore WS errors; HTTP polling still backs it up
      }
    }

    connectLanyardWs()

    return () => {
      cancelled = true
      window.removeEventListener("focus", onFocusOrVisible)
      document.removeEventListener("visibilitychange", onFocusOrVisible)
      window.clearInterval(interval)
      window.clearInterval(hbTimer)
      window.clearTimeout(reconnectTimer)
      try {
        ws?.close()
      } catch {
        // ignore
      }
    }
  }, [])

  // Auto-extract album cover dominant colors for dynamic live/top tracks so 3D CD lighting always matches!
  React.useEffect(() => {
    if (!track.id || track.source === "playlist" || extractedLighting[track.id]) return
    let active = true
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.referrerPolicy = "no-referrer"
    img.onload = () => {
      if (!active) return
      try {
        const canvas = document.createElement("canvas")
        canvas.width = 16
        canvas.height = 16
        const ctx = canvas.getContext("2d")
        if (!ctx) return
        ctx.drawImage(img, 0, 0, 16, 16)
        const data = ctx.getImageData(0, 0, 16, 16).data
        let bestSat = -1
        let bestR = 220
        let bestG = 220
        let bestB = 220
        let sumR = 0
        let sumG = 0
        let sumB = 0
        let count = 0
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const max = Math.max(r, g, b)
          const min = Math.min(r, g, b)
          const lum = (max + min) / 2
          sumR += r
          sumG += g
          sumB += b
          count++
          if (lum > 35 && lum < 235) {
            const sat = (max - min) * (1 - Math.abs(lum - 135) / 135)
            if (sat > bestSat) {
              bestSat = sat
              bestR = r
              bestG = g
              bestB = b
            }
          }
        }
        const avgR = count ? sumR / count : 180
        const avgG = count ? sumG / count : 180
        const avgB = count ? sumB / count : 180
        const computed =
          bestSat > 24
            ? rgbToLighting(bestR, bestG, bestB, avgR, avgG, avgB)
            : LIGHT_MONO_SILVER
        setExtractedLighting((prev) => (track.id ? { ...prev, [track.id]: computed } : prev))
      } catch {
        // Keep deterministic palette fallback if canvas is tainted
      }
    }
    img.src = track.coverUrl
    return () => {
      active = false
    }
  }, [track.id, track.coverUrl, track.source, extractedLighting])

  // Sync mute state to BOTH HTML5 preview audio & hidden YouTube full-track player
  React.useEffect(() => {
    isMutedRef.current = isMuted
    const audio = audioRef.current
    if (audio) {
      audio.muted = isMuted
      audio.volume = 0.72
    }
    const yt = ytPlayerRef.current
    if (yt && ytReadyRef.current) {
      try {
        yt.setVolume(75)
        if (isMuted) yt.mute()
        else yt.unMute()
      } catch {
        // ignore
      }
    }
  }, [isMuted])

  React.useEffect(() => {
    const isLiveNow = liveMode === "now-playing" && track.source === "now-playing"
    isNowPlayingLiveRef.current = isLiveNow
    phys.current.playing = isPlaying || isLiveNow
    isPlayingRef.current = isPlaying
  }, [isPlaying, liveMode, track.source])

  // Real-time Spotify live playback progress ticker synced to Lanyard timestamps
  React.useEffect(() => {
    const ts = track.timestamps
    if (liveMode !== "now-playing" || track.source !== "now-playing" || !ts) {
      setLiveProgress(0)
      return
    }
    const updateLiveBar = () => {
      const span = Math.max(1000, ts.end - ts.start)
      const ratio = Math.max(0, Math.min(1, (Date.now() - ts.start) / span))
      setLiveProgress(ratio)
    }
    updateLiveBar()
    const id = window.setInterval(updateLiveBar, 500)
    return () => window.clearInterval(id)
  }, [liveMode, track.source, track.timestamps])

  React.useEffect(() => {
    liveModeRef.current = liveMode
  }, [liveMode])

  React.useEffect(() => {
    phys.current.bloomPrimary = activeLighting.bloomPrimary
    phys.current.bloomSecondary = activeLighting.bloomSecondary
  }, [activeLighting])

  // Tactile physical spin-nudge ONLY when switching to a different song AFTER initial load (zero wild flip on F5!)
  React.useEffect(() => {
    if (!isHydrated) return
    const key = track.id || track.title
    if (prevSpunTrackIdRef.current === null) {
      prevSpunTrackIdRef.current = key
      return
    }
    if (prevSpunTrackIdRef.current !== key) {
      prevSpunTrackIdRef.current = key
      phys.current.vy += 155
      phys.current.vx -= 70
    }
  }, [isHydrated, track.id, track.title])

  // Play 30s Spotify MP3 preview fallback (guaranteed zero double-audio with YouTube)
  const playPreviewNow = React.useCallback((previewUrl: string) => {
    try {
      ytPlayerRef.current?.pauseVideo()
    } catch {
      // ignore
    }
    engineRef.current = "preview"
    const audio = audioRef.current
    if (!audio) return
    if (!previewUrl) {
      audio.pause()
      setIsPlaying(false)
      setProgress(0)
      return
    }
    if (audio.src !== previewUrl) {
      audio.src = previewUrl
      audio.load()
    }
    audio.currentTime = 0
    setProgress(0)
    const promise = audio.play()
    if (promise !== undefined) {
      promise
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false))
    } else {
      setIsPlaying(true)
    }
  }, [])

  // Mount hidden YouTube IFrame Player slightly after initial paint so F5 hydration stays 100% unblocked!
  React.useEffect(() => {
    let disposed = false
    const host = ytHostRef.current
    if (!host) return

    const bootTimer = window.setTimeout(() => {
      if (disposed) return
      loadYouTubeIframeApi()
        .then((YT) => {
          if (disposed || !ytHostRef.current) return
          const mountNode = document.createElement("div")
          ytHostRef.current.innerHTML = ""
          ytHostRef.current.appendChild(mountNode)

          const player = new YT.Player(mountNode, {
            width: 1,
            height: 1,
            playerVars: {
              autoplay: 0,
              controls: 0,
              disablekb: 1,
              fs: 0,
              iv_load_policy: 3,
              modestbranding: 1,
              rel: 0,
              playsinline: 1,
            },
            events: {
              onReady: (ev) => {
                if (disposed) return
                ytPlayerRef.current = ev.target
                ytReadyRef.current = true
                try {
                  ev.target.setVolume(75)
                  if (isMutedRef.current) ev.target.mute()
                } catch {
                  // ignore
                }
                setYtReadyTick((v) => v + 1)
              },
              onStateChange: (ev) => {
                if (disposed) return
                const st = ev.data
                if (st === YT.PlayerState.PLAYING) {
                  audioRef.current?.pause()
                  engineRef.current = "yt"
                  setIsPlaying(true)
                } else if (st === YT.PlayerState.PAUSED) {
                  if (engineRef.current === "yt") setIsPlaying(false)
                } else if (st === YT.PlayerState.ENDED) {
                  if (isNowPlayingLiveRef.current && !userPausedRef.current) {
                    try {
                      ev.target.seekTo(0, true)
                      ev.target.playVideo()
                    } catch {
                      // ignore
                    }
                  } else {
                    onTrackEndedRef.current()
                  }
                }
              },
              onError: () => {
                if (disposed) return
                // Try next YouTube videoId candidate (bypasses embed-disabled videos!) before falling back to 30s MP3
                const nextIdx = ytCandidateIdxRef.current + 1
                const candidates = ytCandidatesRef.current
                if (nextIdx < candidates.length) {
                  ytCandidateIdxRef.current = nextIdx
                  try {
                    if (userPausedRef.current) {
                      ytPlayerRef.current?.cueVideoById({ videoId: candidates[nextIdx] })
                    } else {
                      ytPlayerRef.current?.loadVideoById({ videoId: candidates[nextIdx] })
                    }
                    return
                  } catch {
                    // fall through to MP3 fallback
                  }
                }
                if (!userPausedRef.current && currentPreviewRef.current) {
                  playPreviewNow(currentPreviewRef.current)
                } else {
                  engineRef.current = "preview"
                }
              },
            },
          })
          ytPlayerRef.current = player
        })
        .catch(() => {
          engineRef.current = "preview"
        })
    }, 900)

    return () => {
      disposed = true
      window.clearTimeout(bootTimer)
      ytReadyRef.current = false
      try {
        ytPlayerRef.current?.destroy()
      } catch {
        // ignore
      }
      ytPlayerRef.current = null
    }
  }, [playPreviewNow])

  // Poll YouTube full-track progress every 250ms while playing so the scrub bar tracks the full 3-5 min song
  React.useEffect(() => {
    if (!isPlaying) return
    const id = window.setInterval(() => {
      if (engineRef.current !== "yt") return
      const yt = ytPlayerRef.current
      if (!yt || !ytReadyRef.current) return
      try {
        const dur = yt.getDuration()
        const cur = yt.getCurrentTime()
        if (dur > 0 && Number.isFinite(dur) && Number.isFinite(cur)) {
          setProgress(Math.max(0, Math.min(1, cur / dur)))
        }
      } catch {
        // ignore
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [isPlaying])

  // Helper to fetch & persist YouTube videoIds in localStorage (0ms instant lookup across refreshes!)
  const resolveYoutubeIds = React.useCallback(async (title: string, artist: string) => {
    const key = `${title.toLowerCase().trim()}::${artist.toLowerCase().trim()}`
    const cached = ytClientCacheRef.current.get(key)
    if (cached) return cached
    try {
      const res = await fetch(
        `/api/spotify/youtube?title=${encodeURIComponent(title)}&artist=${encodeURIComponent(artist)}`,
      )
      if (!res.ok) return []
      const data = (await res.json()) as { videoIds?: string[] }
      const ids = data.videoIds ?? []
      if (ids.length > 0) {
        ytClientCacheRef.current.set(key, ids)
        try {
          const obj: Record<string, string[]> = {}
          let n = 0
          for (const [k, v] of ytClientCacheRef.current.entries()) {
            obj[k] = v
            if (++n >= 60) break
          }
          window.localStorage.setItem("m4ulana_yt_cache_v1", JSON.stringify(obj))
        } catch {
          // ignore storage errors
        }
      }
      return ids
    } catch {
      return []
    }
  }, [])

  React.useEffect(() => {
    poolRef.current = pool
  }, [pool])

  React.useEffect(() => {
    timestampsRef.current = track.timestamps
  }, [track.timestamps])

  // Load & auto-play FULL YouTube track ONLY when the actual song changes (never reloads on 10s Lanyard polling!)
  React.useEffect(() => {
    currentPreviewRef.current = track.previewUrl
    const loadKey = `${track.id || ""}::${track.title}::${track.artist}::${ytReadyTick > 0 ? "yt" : "boot"}`
    if (lastLoadedTrackKeyRef.current === loadKey) return
    lastLoadedTrackKeyRef.current = loadKey

    const mySeq = ++ytReqSeqRef.current
    audioRef.current?.pause()
    setProgress(0)

    const loadFullTrack = async () => {
      const ids = await resolveYoutubeIds(track.title, track.artist)
      if (mySeq !== ytReqSeqRef.current) return

      const yt = ytPlayerRef.current
      if (ids.length > 0 && yt && ytReadyRef.current) {
        engineRef.current = "yt"
        ytCandidatesRef.current = ids
        ytCandidateIdxRef.current = 0
        const ts = timestampsRef.current
        const startSeconds =
          liveModeRef.current === "now-playing" && track.source === "now-playing" && ts?.start
            ? Math.max(0, Math.floor((Date.now() - ts.start) / 1000))
            : 0

        try {
          if (userPausedRef.current) {
            // Silently pre-cue the full track so clicking Play starts instantaneously (no autoplay!)
            yt.cueVideoById({ videoId: ids[0], startSeconds })
          } else {
            yt.loadVideoById({ videoId: ids[0], startSeconds })
          }
        } catch {
          if (!userPausedRef.current && track.previewUrl) {
            playPreviewNow(track.previewUrl)
          }
        }
      } else if (!ytReadyRef.current && ids.length > 0) {
        ytCandidatesRef.current = ids
      } else {
        if (!userPausedRef.current && track.previewUrl) {
          playPreviewNow(track.previewUrl)
        } else {
          engineRef.current = "preview"
        }
      }

      // Silently preload next 3 shuffled covers + YouTube IDs so Next/Shuffle switches in 0ms!
      const upcoming = shuffleBagRef.current.slice(-3)
      for (const idx of upcoming) {
        const nextTrack = poolRef.current[idx]
        if (!nextTrack || nextTrack.title === track.title) continue
        if (nextTrack.coverUrl && !preloadedCoversRef.current.has(nextTrack.coverUrl)) {
          preloadedCoversRef.current.add(nextTrack.coverUrl)
          const img = new Image()
          img.referrerPolicy = "no-referrer"
          img.src = nextTrack.coverUrl
        }
        resolveYoutubeIds(nextTrack.title, nextTrack.artist)
      }
    }

    loadFullTrack()
  }, [
    track.id,
    track.title,
    track.artist,
    track.previewUrl,
    track.source,
    ytReadyTick,
    resolveYoutubeIds,
    playPreviewNow,
  ])

  const pickNextShuffledIndex = React.useCallback(
    (currentIdx: number, poolLen: number) => {
      if (poolLen <= 1) return 0
      if (shuffleBagRef.current.length === 0) {
        shuffleBagRef.current = shuffleIndices(poolLen, currentIdx)
      }
      const next = shuffleBagRef.current.pop()
      if (next === undefined || next >= poolLen || next === currentIdx) {
        shuffleBagRef.current = shuffleIndices(poolLen, currentIdx)
        return shuffleBagRef.current.pop() ?? 0
      }
      return next
    },
    [],
  )

  const handleTogglePlay = React.useCallback(() => {
    if (isPlaying) {
      userPausedRef.current = true
      if (engineRef.current === "yt" && ytPlayerRef.current && ytReadyRef.current) {
        try {
          ytPlayerRef.current.pauseVideo()
        } catch {
          // ignore
        }
      }
      audioRef.current?.pause()
      setIsPlaying(false)
      return
    }

    userPausedRef.current = false
    if (engineRef.current === "yt" && ytPlayerRef.current && ytReadyRef.current) {
      try {
        // When joining Maulana's live Now Playing track, sync right to the live second!
        const ts = timestampsRef.current
        if (isNowPlayingLiveRef.current && ts?.start) {
          const liveSec = Math.max(0, Math.floor((Date.now() - ts.start) / 1000))
          ytPlayerRef.current.seekTo(liveSec, true)
        }
        ytPlayerRef.current.playVideo()
        setIsPlaying(true)
        return
      } catch {
        // fall through to preview audio
      }
    }

    if (track.previewUrl) {
      playPreviewNow(track.previewUrl)
    } else {
      const playableIdx = pool.findIndex((t, i) => i !== trackIndex && Boolean(t.previewUrl))
      if (playableIdx >= 0) {
        historyRef.current.push(playableIdx)
        setTrackIndex(playableIdx)
      }
    }
  }, [isPlaying, track.previewUrl, pool, trackIndex, playPreviewNow])

  const handlePrev = React.useCallback(() => {
    const hist = historyRef.current
    let prevIdx: number
    if (hist.length > 1) {
      hist.pop()
      prevIdx = hist[hist.length - 1] ?? 0
    } else {
      prevIdx = pickNextShuffledIndex(trackIndex, pool.length)
      hist.push(prevIdx)
    }
    setTrackIndex(prevIdx)
  }, [pool.length, trackIndex, pickNextShuffledIndex])

  const handleNext = React.useCallback(
    (autoPlayAudio = false) => {
      if (autoPlayAudio) userPausedRef.current = false
      const nextIdx = pickNextShuffledIndex(trackIndex, pool.length)
      historyRef.current.push(nextIdx)
      if (historyRef.current.length > 40) historyRef.current.shift()
      setTrackIndex(nextIdx)
    },
    [pool.length, trackIndex, pickNextShuffledIndex],
  )

  React.useEffect(() => {
    onTrackEndedRef.current = () => handleNext(true)
  }, [handleNext])

  // Continuous live auto-shuffle while idle (cycles random tracks every 7.5s with 3D spin kick!)
  React.useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return
      if (isPlayingRef.current || phys.current.hovering || searchOpenRef.current) return
      // When Spotify is actively playing a live track right now, keep spotlighting it until user shuffles!
      if (liveModeRef.current === "now-playing" && track.source === "now-playing") return
      handleNext(false)
    }, 7500)
    return () => window.clearInterval(timer)
  }, [handleNext, track.source])

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))

    if (engineRef.current === "yt" && ytPlayerRef.current && ytReadyRef.current) {
      try {
        const dur = ytPlayerRef.current.getDuration()
        if (dur > 0 && Number.isFinite(dur)) {
          ytPlayerRef.current.seekTo(ratio * dur, true)
          setProgress(ratio)
          return
        }
      } catch {
        // fall through
      }
    }

    const audio = audioRef.current
    if (!audio || !audio.duration || !Number.isFinite(audio.duration)) return
    audio.currentTime = ratio * audio.duration
    setProgress(ratio)
  }

  // 60fps Damped Spring-Mass Physics + Dynamic Studio Lighting Loop (pauses automatically when scrolled off-screen!)
  React.useEffect(() => {
    const stageEl = stageRef.current
    let raf = 0
    let isVisible = true
    let last = performance.now()
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    const STIFFNESS = 148
    const DAMPING = 13.5

    const tick = (now: number) => {
      if (!isVisible) {
        raf = 0
        return
      }
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const p = phys.current

      // Gentle ambient breathing even while paused, livelier motion while playing music
      if (!reduced) {
        p.phase += dt * (p.playing ? 1.15 : 0.42)
      }

      let targetRx = p.trx
      let targetRy = p.try
      let targetRz = p.trz
      let targetTx = p.ttx
      let targetTy = p.tty

      if (!p.hovering) {
        const t = p.phase
        targetRx = 20 + Math.sin(t * 1.15) * 11
        targetRy = -26 + Math.cos(t * 0.85) * 14
        targetRz = -16 + Math.sin(t * 0.65) * 4.5
        targetTx = Math.cos(t * 0.85) * 3
        targetTy = Math.sin(t * 1.15) * 4
      }

      const stepAxis = (pos: number, vel: number, target: number) => {
        const force = (target - pos) * STIFFNESS - vel * DAMPING
        const nextVel = vel + force * dt
        const nextPos = pos + nextVel * dt
        return [nextPos, nextVel] as const
      }

      ;[p.rx, p.vx] = stepAxis(p.rx, p.vx, targetRx)
      ;[p.ry, p.vy] = stepAxis(p.ry, p.vy, targetRy)
      ;[p.rz, p.vz] = stepAxis(p.rz, p.vz, targetRz)
      ;[p.tx, p.vtx] = stepAxis(p.tx, p.vtx, targetTx)
      ;[p.ty, p.vty] = stepAxis(p.ty, p.vty, targetTy)

      const discEl = discGroupRef.current
      if (discEl) {
        const lightCatch = Math.max(
          0,
          Math.min(1, 0.52 + (p.ry + 24) / 56 + (22 - p.rx) / 68),
        )
        const bloomSpread = (16 + lightCatch * 12).toFixed(1)
        const rimShiftX = (-p.ry * 0.28).toFixed(1)
        const rimShiftY = (p.rx * 0.24).toFixed(1)

        discEl.style.transform = `translate3d(${p.tx.toFixed(2)}px, ${p.ty.toFixed(2)}px, 0px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`
        discEl.style.filter = `drop-shadow(${rimShiftX}px ${rimShiftY}px ${bloomSpread}px ${p.bloomPrimary}) drop-shadow(${(-Number(rimShiftX) * 0.7).toFixed(1)}px ${(-Number(rimShiftY) * 0.7).toFixed(1)}px 18px ${p.bloomSecondary})`

        if (artFaceRef.current) {
          const bright = (0.86 + lightCatch * 0.26).toFixed(3)
          const contrast = (1.1 - lightCatch * 0.06).toFixed(3)
          artFaceRef.current.style.filter = `brightness(${bright}) contrast(${contrast}) saturate(1.12)`
        }

        if (sheenRef.current) {
          const sx = (p.ry * 1.85 + 22).toFixed(1)
          const sy = (-p.rx * 1.65 + 14).toFixed(1)
          const rot = (30 + p.rz * 0.65).toFixed(1)
          const op = (0.28 + lightCatch * 0.56).toFixed(3)
          sheenRef.current.style.transform = `translate3d(${sx}%, ${sy}%, 0) rotate(${rot}deg)`
          sheenRef.current.style.opacity = op
        }

        if (holoRef.current) {
          const holoDeg = (p.ry * 3.4 - p.rx * 2.4).toFixed(1)
          const holoOp = (0.26 + Math.abs(p.ry + 24) / 70 + lightCatch * 0.22).toFixed(3)
          holoRef.current.style.transform = `rotate(${holoDeg}deg)`
          holoRef.current.style.opacity = String(Math.min(0.72, Number(holoOp)))
        }

        if (hubMirrorRef.current) {
          hubMirrorRef.current.style.transform = `translate(-50%, -50%) rotate(${(p.ry * 2.6 + p.rx * 1.8).toFixed(1)}deg)`
        }

        if (rimLightRef.current) {
          rimLightRef.current.style.transform = `rotate(${(p.ry * 1.8 - p.rx * 1.2).toFixed(1)}deg)`
        }
      }

      raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries[entries.length - 1]?.isIntersecting ?? true
        if (nextVis && !isVisible) {
          isVisible = true
          last = performance.now()
          if (!raf) raf = requestAnimationFrame(tick)
        } else if (!nextVis) {
          isVisible = false
          if (raf) {
            cancelAnimationFrame(raf)
            raf = 0
          }
        }
      },
      { rootMargin: "120px" },
    )
    if (stageEl) io.observe(stageEl)

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1

    const p = phys.current
    p.hovering = true
    p.trx = -ny * 36 + 10
    p.try = nx * 42 - 12
    p.trz = -14 + nx * 9
    p.ttx = nx * 12
    p.tty = ny * 10

    if (p.hasLastPointer) {
      const dx = e.clientX - p.lastPointerX
      const dy = e.clientY - p.lastPointerY
      p.vy += Math.max(-120, Math.min(120, dx * 2.2))
      p.vx -= Math.max(-120, Math.min(120, dy * 2.2))
    }
    p.lastPointerX = e.clientX
    p.lastPointerY = e.clientY
    p.hasLastPointer = true
  }

  const handlePointerLeave = () => {
    const p = phys.current
    p.hovering = false
    p.hasLastPointer = false
  }

  const handleSelectSearchedTrack = React.useCallback(
    (item: SpotifySearchResult | OpticalTrack) => {
      userPausedRef.current = false
      const key = `${item.title.toLowerCase()}::${item.artist.toLowerCase()}`
      const existingIdx = poolRef.current.findIndex(
        (t) => `${t.title.toLowerCase()}::${t.artist.toLowerCase()}` === key,
      )

      if (existingIdx >= 0) {
        historyRef.current.push(existingIdx)
        setTrackIndex(existingIdx)
        if (existingIdx === trackIndex) {
          // Already on this track: immediately start playing
          if (engineRef.current === "yt" && ytPlayerRef.current && ytReadyRef.current) {
            try {
              ytPlayerRef.current.playVideo()
              setIsPlaying(true)
            } catch {
              if (item.previewUrl) playPreviewNow(item.previewUrl)
            }
          } else if (item.previewUrl) {
            playPreviewNow(item.previewUrl)
          }
        }
      } else {
        const optical: OpticalTrack = {
          id: item.id || `search-${Date.now()}`,
          title: item.title,
          artist: item.artist,
          album: item.album,
          year: item.year || "2026",
          catalogNo: makeClientCatalogNo(item.artist),
          spotifyUrl: item.spotifyUrl,
          coverUrl: item.coverUrl,
          previewUrl: item.previewUrl,
          lighting: hashPalette(`${item.title}-${item.artist}`),
          source: "playlist",
        }
        const nextPool = [optical, ...poolRef.current]
        poolRef.current = nextPool
        setPool(nextPool)
        shuffleBagRef.current = shuffleIndices(nextPool.length, 0)
        historyRef.current = [0]
        setTrackIndex(0)
      }

      // Celebratory 3D spin kick when loading the chosen track
      phys.current.vy += 320
      phys.current.vx -= 140
      phys.current.vz += 58
      setSearchOpen(false)
      setSearchQuery("")
      setSearchResults([])
    },
    [trackIndex, playPreviewNow],
  )

  const handleDiscTap = () => {
    phys.current.vy += 260
    phys.current.vx -= 140
    phys.current.vz += 55
    handleTogglePlay()
  }

  const lighting = activeLighting
  const isNowPlayingLive = liveMode === "now-playing" && track.source === "now-playing"
  const sourceLabel = isNowPlayingLive
    ? "Now Playing"
    : liveMode === "top-tracks" || liveMode === "now-playing"
      ? "Top Shuffle"
      : "Shuffle Mix"

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex aspect-square w-full flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.08] bg-black p-5 select-none lg:aspect-auto lg:min-h-0 lg:flex-1"
    >
      {/* Hidden YouTube Full-Track Audio Engine (1x1 off-flow, zero visual clutter) */}
      <div
        ref={ytHostRef}
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -left-2 h-px w-px overflow-hidden opacity-0"
      />

      {/* Fallback 30s Official Spotify MP3 Preview Audio Element */}
      <audio
        ref={audioRef}
        src={track.previewUrl || undefined}
        preload="metadata"
        onTimeUpdate={(e) => {
          if (engineRef.current !== "preview") return
          const el = e.currentTarget
          if (el.duration && Number.isFinite(el.duration)) {
            setProgress(el.currentTime / el.duration)
          }
        }}
        onEnded={() => {
          if (engineRef.current !== "preview") return
          if (isNowPlayingLive && !userPausedRef.current) {
            const el = audioRef.current
            if (el) {
              el.currentTime = 0
              el.play().catch(() => undefined)
            }
          } else {
            handleNext(true)
          }
        }}
        onPause={() => {
          if (engineRef.current === "preview") setIsPlaying(false)
        }}
        onPlay={() => {
          if (engineRef.current === "preview") setIsPlaying(true)
        }}
      />

      {/* Ultra-subtle album-color studio ambient backwash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-22 transition-all duration-700"
        style={{
          background: `radial-gradient(circle at 52% 48%, ${lighting.bloomPrimary} 0%, transparent 62%)`,
        }}
      />

      {/* Top Header: Spotify Mark + Live/Top Shuffle Status + Instant Shuffle Button + Open Spotify */}
      <div className="relative z-20 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <svg
            viewBox="0 0 24 24"
            fill="#1DB954"
            className="h-[16px] w-[16px] shrink-0"
            aria-hidden="true"
          >
            <path d={siSpotify.path} />
          </svg>

          <button
            type="button"
            onClick={() => handleNext(false)}
            aria-label="Shuffle random track"
            title="Klik untuk shuffle acak lagu berikutnya"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-0.5 text-[10.5px] font-semibold text-white/85 transition-colors hover:border-white/25 hover:bg-white/14 hover:text-white active:scale-95"
          >
            {isNowPlayingLive ? (
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#1DB954]" />
            ) : (
              <Shuffle className="h-2.5 w-2.5 text-[#1DB954]" />
            )}
            <span>{sourceLabel}</span>
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSearchOpen((o) => !o)}
            aria-label="Search song"
            title="Cari lagu apa aja & putar di CD"
            className="flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/75 transition-colors hover:border-white/30 hover:bg-white/14 hover:text-white active:scale-95"
          >
            <Search className="h-3 w-3" />
          </button>

          <a
            href={track.spotifyUrl || SPOTIFY_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${track.title} on Spotify`}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/12 bg-white/[0.05] px-2 py-0.5 text-[10.5px] font-semibold text-white/70 transition-colors hover:border-white/30 hover:bg-white/12 hover:text-white"
          >
            <span className="flex h-2.5 items-end gap-[1.5px]" aria-hidden="true">
              <span
                className={`h-full w-[2px] origin-bottom rounded-full transition-colors duration-500 ${isPlaying || isNowPlayingLive ? "animate-eq-1" : "scale-y-[0.3] opacity-45"}`}
                style={{ backgroundColor: lighting.rimPrimary }}
              />
              <span
                className={`h-full w-[2px] origin-bottom rounded-full transition-colors duration-500 ${isPlaying || isNowPlayingLive ? "animate-eq-2" : "scale-y-[0.45] opacity-45"}`}
                style={{ backgroundColor: lighting.rimPrimary }}
              />
              <span
                className={`h-full w-[2px] origin-bottom rounded-full transition-colors duration-500 ${isPlaying || isNowPlayingLive ? "animate-eq-3" : "scale-y-[0.25] opacity-45"}`}
                style={{ backgroundColor: lighting.rimPrimary }}
              />
            </span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Sleek In-Card Song Search Overlay */}
      {searchOpen && (
        <div
          onPointerMove={(e) => e.stopPropagation()}
          className="absolute inset-0 z-30 flex flex-col bg-black/92 p-4 backdrop-blur-xl"
        >
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search any song or artist..."
                className="h-[36px] w-full rounded-full border border-white/14 bg-white/[0.08] pr-8 pl-8.5 text-[12.5px] text-white placeholder:text-white/40 focus:border-white/30 focus:bg-white/[0.11] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("")
                    setSearchResults([])
                    searchInputRef.current?.focus()
                  }}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex h-4 w-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-white/45 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              aria-label="Close search"
              className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.06] text-white/75 transition-colors hover:bg-white/14 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="bento-scroll mt-3 flex-1 space-y-1 overflow-y-auto pr-0.5">
            {searchLoading ? (
              <div className="flex h-full items-center justify-center gap-2 text-[12px] text-white/50">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Searching...</span>
              </div>
            ) : searchQuery.trim() ? (
              searchResults.length > 0 ? (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSearchedTrack(item)}
                    className="group/row flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] p-1.5 text-left transition-colors hover:bg-white/[0.09]"
                  >
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 shrink-0 rounded-[8px] border border-white/10 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-white group-hover/row:text-[#1DB954]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-white/50">{item.artist}</p>
                    </div>
                    <Play className="h-3.5 w-3.5 shrink-0 fill-current text-white/35 transition-colors group-hover/row:text-white" />
                  </button>
                ))
              ) : (
                <div className="flex h-full items-center justify-center text-[12px] text-white/45">
                  Lagu tidak ditemukan.
                </div>
              )
            ) : (
              <>
                <p className="px-1.5 pb-1 font-mono text-[10px] tracking-[0.14em] text-white/40 uppercase">
                  From playlist
                </p>
                {pool.slice(0, 8).map((item, idx) => (
                  <button
                    key={`${item.id ?? item.title}-${idx}`}
                    type="button"
                    onClick={() => handleSelectSearchedTrack(item)}
                    className="group/row flex w-full cursor-pointer items-center gap-2.5 rounded-[12px] p-1.5 text-left transition-colors hover:bg-white/[0.09]"
                  >
                    <img
                      src={item.coverUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="h-9 w-9 shrink-0 rounded-[8px] border border-white/10 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-white group-hover/row:text-[#1DB954]">
                        {item.title}
                      </p>
                      <p className="truncate text-[11px] text-white/50">{item.artist}</p>
                    </div>
                    <Play className="h-3.5 w-3.5 shrink-0 fill-current text-white/35 transition-colors group-hover/row:text-white" />
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      )}

      {/* Centerpiece: 1:1 3D Extruded Optical Disc with Spring Physics */}
      <div
        className="relative z-10 my-auto flex flex-1 items-center justify-center"
        style={{ perspective: "920px" }}
      >
        <div
          ref={discGroupRef}
          className="relative"
          style={{
            transform: "translate3d(0px, 0px, 0px) rotateX(22deg) rotateY(-28deg) rotateZ(-16deg)",
            transformStyle: "preserve-3d",
            willChange: "transform, filter",
          }}
        >
          {/* Extruded 3D Clear Polycarbonate Thickness Stack (Z = -4px .. -1px) */}
          {[-4, -3, -2, -1].map((z) => (
            <div
              key={z}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                transform: `translateZ(${z}px)`,
                maskImage: HOLLOW_DISC_MASK,
                WebkitMaskImage: HOLLOW_DISC_MASK,
                background:
                  z === -4
                    ? `conic-gradient(from 210deg, ${lighting.edgeGlow}, ${lighting.rimPrimary} 95deg, rgba(255,255,255,0.28) 180deg, ${lighting.rimSecondary} 270deg, ${lighting.edgeGlow})`
                    : `linear-gradient(135deg, ${lighting.edgeGlow}, rgba(30,30,36,0.75) 55%, ${lighting.rimPrimary})`,
                opacity: z === -4 ? 0.9 : 0.55,
              }}
            />
          ))}

          {/* Interactive Front Disc Face (Z = 0px) */}
          <button
            type="button"
            onClick={handleDiscTap}
            aria-label={`${track.title} by ${track.artist} — click to play or pause`}
            className="relative block h-[206px] w-[206px] cursor-pointer rounded-full bg-transparent outline-none xl:h-[222px] xl:w-[222px]"
            style={{
              transform: "translateZ(0px)",
              transformStyle: "preserve-3d",
            }}
          >
            {/* Outer Clear Polycarbonate Rim (refracting album-matched light; smoked dark before hydration) */}
            <div
              ref={rimLightRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                maskImage: HOLLOW_DISC_MASK,
                WebkitMaskImage: HOLLOW_DISC_MASK,
                background: isHydrated
                  ? `conic-gradient(from 220deg, ${lighting.keyTint} 0deg, ${lighting.rimPrimary} 85deg, ${lighting.rimSecondary} 170deg, rgba(255,255,255,0.92) 275deg, ${lighting.keyTint} 360deg)`
                  : "conic-gradient(from 220deg, rgba(44,48,56,0.75), rgba(20,22,26,0.9) 120deg, rgba(64,68,78,0.6) 240deg, rgba(44,48,56,0.75))",
              }}
            />

            {/* Main Hollow Disc Surface */}
            <div
              className="relative h-full w-full overflow-hidden rounded-full"
              style={{
                maskImage: HOLLOW_DISC_MASK,
                WebkitMaskImage: HOLLOW_DISC_MASK,
              }}
            >
              {/* Layer 1: Upright Full-Bleed Silkscreened Album Cover */}
              <div
                ref={artFaceRef}
                className={`absolute inset-[2.5px] overflow-hidden rounded-full bg-[#101215] ${
                  isHydrated ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  maskImage: ARTWORK_RING_MASK,
                  WebkitMaskImage: ARTWORK_RING_MASK,
                }}
              >
                {isHydrated && (
                  <img
                    src={track.coverUrl}
                    alt={`${track.album} — ${track.artist}`}
                    referrerPolicy="no-referrer"
                    fetchPriority="high"
                    draggable={false}
                    className="h-full w-full scale-[1.06] object-cover"
                  />
                )}
                {/* Authentic dark collector's bottom print arc */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[37%] bg-gradient-to-t from-black/95 via-black/78 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-3.5 flex flex-col items-center text-center"
                >
                  <span
                    className="font-mono text-[6.5px] font-bold tracking-[0.22em] uppercase"
                    style={{ color: lighting.rimPrimary }}
                  >
                    COMPACT DISC · {isHydrated ? track.year : "2026"}
                  </span>
                  <span className="mt-0.5 max-w-[110px] truncate font-mono text-[5.5px] tracking-[0.14em] text-white/65 uppercase">
                    {isHydrated ? `${track.catalogNo} · ${track.album}` : "SHUFFLE MIX"}
                  </span>
                </div>
              </div>

              {/* Layer 2: Translucent Smoky Clear Polycarbonate Clamping Hub */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[31.5%] w-[31.5%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/45 shadow-[inset_0_0_12px_rgba(255,255,255,0.25),0_0_8px_rgba(0,0,0,0.75)]"
                style={{
                  background:
                    "radial-gradient(circle at center, rgba(6,6,8,0.88) 36%, rgba(160,168,184,0.34) 44%, rgba(255,255,255,0.58) 54%, rgba(90,96,110,0.34) 64%, rgba(18,18,24,0.72) 78%, rgba(255,255,255,0.42) 96%)",
                }}
              />

              {/* Layer 3: Tilt-Reactive Silver Mirror Clamping Ring */}
              <div
                ref={hubMirrorRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[21.5%] w-[21.5%] rounded-full border border-white/65"
                style={{
                  transform: "translate(-50%, -50%)",
                  background:
                    "conic-gradient(from 40deg, rgba(255,255,255,0.78), rgba(45,48,58,0.42), rgba(255,255,255,0.85), rgba(35,38,48,0.4), rgba(255,255,255,0.78))",
                }}
              />

              {/* Layer 4: Innermost Clear Spindle Bevel Lip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 h-[12.6%] w-[12.6%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/55"
              />

              {/* Layer 5: Album-Matched Iridescent Foil Reflection */}
              <div
                ref={holoRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 mix-blend-color-dodge"
                style={{
                  background: `conic-gradient(from 0deg, transparent 0deg, ${lighting.holoA} 45deg, ${lighting.holoB} 115deg, transparent 175deg, ${lighting.holoC} 240deg, ${lighting.holoA} 305deg, transparent 360deg)`,
                }}
              />

              {/* Layer 6: Physics-Driven Wide Studio Gloss Clearcoat Sweep */}
              <div
                ref={sheenRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-1/2 mix-blend-screen"
                style={{
                  opacity: isHydrated ? undefined : 0.14,
                  background: `linear-gradient(125deg, transparent 34%, ${lighting.bloomSecondary} 44%, ${lighting.keyTint} 50%, ${lighting.bloomPrimary} 56%, transparent 66%)`,
                }}
              />

              {/* Layer 7: Crisp Outer Polycarbonate Rim Specular + Album-Color Rim Graze */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full"
                style={{
                  boxShadow: `inset 2px 2px 5px ${lighting.keyTint}, inset -2.5px -2.5px 7px ${lighting.rimPrimary}`,
                }}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Bottom Interactive Progress Scrub Bar + Track Info + Real Audio Playback Controls */}
      <div className="relative z-20 flex flex-col gap-2">
        {/* Click-to-seek thin audio progress bar */}
        <div
          role="slider"
          aria-label="Audio progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress * 100)}
          tabIndex={0}
          onClick={handleScrub}
          className="group/bar flex h-2 cursor-pointer items-center"
        >
          <div className="relative h-[2.5px] w-full overflow-hidden rounded-full bg-white/14 transition-all group-hover/bar:h-[4px]">
            <div
              className="h-full rounded-full transition-[width] duration-300"
              style={{
                width: `${((isPlaying ? progress : isNowPlayingLive ? liveProgress : progress) * 100).toFixed(1)}%`,
                backgroundColor: lighting.rimPrimary,
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-2.5">
          <a
            href={track.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`group/track min-w-0 ${isHydrated ? "opacity-100" : "opacity-0"}`}
          >
            <p className="truncate text-[15.5px] leading-tight font-bold tracking-[-0.02em] text-white transition-colors group-hover/track:text-[#1DB954]">
              {isHydrated ? track.title : "\u00A0"}
            </p>
            <p className="mt-0.5 truncate text-[12px] text-white/50">
              {isHydrated ? track.artist : "\u00A0"}
            </p>
          </a>

          <div data-spotify-control="" className="flex shrink-0 items-center gap-0.5">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous track"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
            >
              <SkipBack className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="mx-0.5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" />
              ) : (
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => handleNext(false)}
              aria-label="Shuffle next track"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
            >
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
