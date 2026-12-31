"use client"

import * as React from "react"
import Link from "next/link"
import { ArrowLeft, ChevronLeft, ChevronRight, MapPin, RefreshCw, X } from "lucide-react"
import type { GalleryPhoto } from "@/data/gallery"

interface PhotoGalleryViewProps {
  initialPhotos: GalleryPhoto[]
  initialSource: "google-drive" | "fallback"
}

export function PhotoGalleryView({ initialPhotos, initialSource }: PhotoGalleryViewProps) {
  const [photos, setPhotos] = React.useState<GalleryPhoto[]>(initialPhotos)
  const [source, setSource] = React.useState<"google-drive" | "fallback">(initialSource)
  const [isSyncing, setIsSyncing] = React.useState(false)
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All")
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const touchStartXRef = React.useRef<number | null>(null)

  const syncFromDrive = React.useCallback(async (force = false) => {
    setIsSyncing(true)
    try {
      const res = await fetch(force ? "/api/gallery?refresh=1" : "/api/gallery", {
        cache: force ? "no-store" : "default",
      })
      if (!res.ok) return
      const data = (await res.json()) as {
        photos?: GalleryPhoto[]
        source?: "google-drive" | "fallback"
      }
      if (Array.isArray(data.photos) && data.photos.length > 0) {
        setPhotos(data.photos)
        if (data.source) setSource(data.source)
      }
    } catch {
      // Keep current photos silently on network hiccup
    } finally {
      setIsSyncing(false)
    }
  }, [])

  // Background re-check on mount so client-side navigation from `/` always sees fresh Drive uploads
  React.useEffect(() => {
    void syncFromDrive(false)
  }, [syncFromDrive])

  const categories = React.useMemo(() => {
    const unique = Array.from(new Set(photos.map((item) => item.category).filter(Boolean)))
    return ["All", ...unique]
  }, [photos])

  const filteredPhotos = React.useMemo(() => {
    if (selectedCategory === "All") return photos
    return photos.filter((item) => item.category === selectedCategory)
  }, [photos, selectedCategory])

  const activePhoto: GalleryPhoto | null =
    activeIndex !== null && filteredPhotos[activeIndex] ? filteredPhotos[activeIndex] : null

  const closeLightbox = React.useCallback(() => {
    setActiveIndex(null)
  }, [])

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return prev
      return (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    })
  }, [filteredPhotos.length])

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return prev
      return (prev + 1) % filteredPhotos.length
    })
  }, [filteredPhotos.length])

  // Keyboard navigation + body scroll lock while Lightbox is open
  React.useEffect(() => {
    if (activeIndex === null) return

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox()
      else if (e.key === "ArrowLeft") goPrev()
      else if (e.key === "ArrowRight") goNext()
    }

    window.addEventListener("keydown", onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [activeIndex, closeLightbox, goPrev, goNext])

  // Reset active index when category filter changes
  React.useEffect(() => {
    setActiveIndex(null)
  }, [selectedCategory])

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current
    const delta = endX - touchStartXRef.current
    touchStartXRef.current = null
    if (Math.abs(delta) < 42) return
    if (delta > 0) goPrev()
    else goNext()
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-white">
      {/* Subtle Axi-matched Ambient Radial Wash & Dot Matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(62% 48% at 14% 0%, rgba(28, 126, 76, 0.22) 0%, rgba(28, 126, 76, 0.04) 44%, transparent 72%), radial-gradient(54% 46% at 88% 4%, rgba(36, 98, 168, 0.18) 0%, rgba(36, 98, 168, 0.03) 45%, transparent 74%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pass-dot-grid pointer-events-none fixed inset-0 z-0 opacity-[0.34]"
        style={{
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.12) 65%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.12) 65%, transparent 100%)",
        }}
      />

      <main className="relative z-10 mx-auto max-w-[1360px] px-4 pt-6 pb-20 sm:px-6 lg:px-8">
        {/* Minimal Top Navigation Bar */}
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex h-[40px] items-center gap-2 rounded-full border border-white/12 bg-[#101010]/85 px-4 text-[13.5px] font-semibold text-white/85 backdrop-blur-md transition-colors hover:border-white/24 hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Home</span>
          </Link>

          <div className="flex items-center gap-3 text-[13px] font-medium text-white/50 sm:gap-4">
            <span className="font-mono tracking-tight text-white/60">@m4ulanash</span>
            <span className="h-3.5 w-px bg-white/12" aria-hidden="true" />
            <span className="tabular-nums">
              {String(filteredPhotos.length).padStart(2, "0")}{" "}
              {filteredPhotos.length === 1 ? "frame" : "frames"}
            </span>
            <button
              type="button"
              onClick={() => void syncFromDrive(true)}
              disabled={isSyncing}
              title={source === "google-drive" ? "Sync latest photos from Google Drive" : "Retry Google Drive sync"}
              aria-label="Sync photos from Google Drive"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#101010]/85 text-white/55 transition-colors hover:border-white/24 hover:bg-white/10 hover:text-white disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </header>

        {/* Editorial Title + Category Filter Bar */}
        <section className="mt-10 mb-8 flex flex-col justify-between gap-6 md:mt-12 md:mb-10 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h1 className="text-[40px] leading-[1.02] font-extrabold tracking-[-0.04em] text-white sm:text-[54px]">
              Gallery
            </h1>
            <p className="mt-3 text-[15px] leading-[1.6] text-white/55 sm:text-[16px]">
              Frames, warm interiors, and night streets captured outside of code. Click any photo to
              view fullscreen.
            </p>
          </div>

          {/* Category Filter Pills */}
          <nav aria-label="Gallery categories" className="flex flex-wrap items-center gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`h-[36px] cursor-pointer rounded-full px-4 text-[13px] font-semibold transition-all active:scale-[0.97] ${
                    active
                      ? "bg-white text-black shadow-[0_6px_24px_rgba(255,255,255,0.16)]"
                      : "border border-white/10 bg-[#101010]/85 text-white/65 hover:border-white/22 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </nav>
        </section>

        {/* Editorial Masonry Grid (preserves natural portrait & landscape ratios) */}
        <section
          aria-label="Photography masonry grid"
          className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4"
        >
          {filteredPhotos.map((photo, index) => {
            const hasMeta = Boolean(photo.caption || photo.location)
            return (
              <article key={photo.id} className="mb-4 break-inside-avoid">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className="group relative block w-full cursor-pointer overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#101010] text-left transition-[border-color] duration-300 hover:border-white/24 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.src}
                    alt={photo.caption || `Photography frame ${index + 1}`}
                    width={photo.width}
                    height={photo.height}
                    referrerPolicy="no-referrer"
                    loading={index < 8 ? "eager" : "lazy"}
                    decoding="async"
                    className="block h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Minimalist Hover Caption & Location Overlay */}
                  {hasMeta && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/88 via-black/45 to-transparent px-4 pt-12 pb-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                      {photo.caption && (
                        <p className="line-clamp-2 text-[14px] leading-[1.35] font-semibold tracking-[-0.01em] text-white">
                          {photo.caption}
                        </p>
                      )}
                      {photo.location && (
                        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-white/60">
                          <MapPin className="h-3 w-3 shrink-0 text-white/50" />
                          <span className="truncate">{photo.location}</span>
                        </p>
                      )}
                    </div>
                  )}
                </button>
              </article>
            )
          })}
        </section>
      </main>

      {/* Minimalist Fullscreen Lightbox */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption || `Photo ${activeIndex + 1}`}
          onClick={closeLightbox}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-black/94 p-4 backdrop-blur-xl sm:p-6"
        >
          {/* Lightbox Top Bar */}
          <div
            className="mx-auto flex w-full max-w-[1360px] items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="font-mono text-[12.5px] tracking-[0.16em] text-white/55 tabular-nums">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(filteredPhotos.length).padStart(2, "0")}
            </span>

            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close lightbox"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.06] text-white/80 transition-colors hover:bg-white/16 hover:text-white active:scale-[0.96]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Lightbox Main Stage */}
          <div className="relative mx-auto flex min-h-0 w-full max-w-[1360px] flex-1 items-center justify-center py-4">
            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goPrev()
                }}
                aria-label="Previous photo"
                className="absolute left-0 z-20 hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-black/55 text-white/80 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/14 hover:text-white active:scale-[0.96] sm:flex"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-full max-w-full items-center justify-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activePhoto.fullSrc}
                alt={activePhoto.caption || `Photography frame ${activeIndex + 1}`}
                width={activePhoto.width}
                height={activePhoto.height}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] w-auto max-w-[92vw] rounded-[18px] border border-white/10 object-contain shadow-[0_28px_80px_rgba(0,0,0,0.75)] sm:max-w-[82vw]"
              />
            </div>

            {filteredPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goNext()
                }}
                aria-label="Next photo"
                className="absolute right-0 z-20 hidden h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-black/55 text-white/80 backdrop-blur-md transition-colors hover:border-white/30 hover:bg-white/14 hover:text-white active:scale-[0.96] sm:flex"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>

          {/* Minimalist Lightbox Caption + Location Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mx-auto flex min-h-[28px] w-full max-w-[780px] flex-col items-center gap-3 text-center"
          >
            {(activePhoto.caption || activePhoto.location) && (
              <div>
                {activePhoto.caption && (
                  <p className="text-[15px] leading-[1.4] font-semibold tracking-[-0.01em] text-white sm:text-[16px]">
                    {activePhoto.caption}
                  </p>
                )}
                {activePhoto.location && (
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[13px] text-white/55">
                    <MapPin className="h-3.5 w-3.5 text-white/45" />
                    <span>{activePhoto.location}</span>
                  </p>
                )}
              </div>
            )}

            {/* Mobile Prev/Next Controls */}
            {filteredPhotos.length > 1 && (
              <div className="flex items-center gap-3 sm:hidden">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.06] text-white/80 active:scale-[0.96]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/14 bg-white/[0.06] text-white/80 active:scale-[0.96]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
