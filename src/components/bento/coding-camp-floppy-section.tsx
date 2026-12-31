"use client"

import * as React from "react"
import { ArrowUpRight } from "lucide-react"
import { CERTIFICATIONS, type CertificationItem } from "@/data/portfolio"

interface FloppyTheme {
  id: string
  serial: string
  shutterCode: string
  shortLabel: string
  summary: string
  /** Shell appearance matching the 5 exact disks in 1080x1350.mp4 */
  variant: "obsidian" | "clear-holo" | "retro-beige" | "titanium" | "cobalt-violet"
  shellBg: string
  shellBorder: string
  shellShadow: string
  shutterBg: string
  shutterText: string
  shutterBorder: string
  hdColor: string
  ledColor: string
  ledGlow: string
  labelBg: string
  labelBorder: string
  labelText: string
  labelMuted: string
  isLightLabel: boolean
  accentHex: string
}

const FLOPPY_THEMES: FloppyTheme[] = [
  {
    id: "cc-001",
    serial: "CC 001",
    shutterCode: "CC / FE-01",
    shortLabel: "Fundamental FE",
    summary:
      "Web Components, bundlers, asynchronous REST API integration, dan arsitektur aplikasi front-end modern skala produksi.",
    variant: "obsidian",
    shellBg: "linear-gradient(155deg, #25282e 0%, #17191d 48%, #101215 100%)",
    shellBorder: "rgba(255,255,255,0.14)",
    shellShadow: "0 28px 65px rgba(0,0,0,0.88), inset 0 1px 1px rgba(255,255,255,0.18)",
    shutterBg:
      "linear-gradient(105deg, #9ca3af 0%, #e5e7eb 28%, #c7cdd6 52%, #f3f4f6 76%, #8b93a0 100%)",
    shutterText: "#181a1f",
    shutterBorder: "rgba(255,255,255,0.55)",
    hdColor: "rgba(255,255,255,0.34)",
    ledColor: "#34d399",
    ledGlow: "0 0 8px #34d399",
    labelBg: "linear-gradient(160deg, #1b1e23 0%, #111317 55%, #0c0e11 100%)",
    labelBorder: "rgba(255,255,255,0.12)",
    labelText: "#ffffff",
    labelMuted: "rgba(255,255,255,0.55)",
    isLightLabel: false,
    accentHex: "#34d399",
  },
  {
    id: "cc-002",
    serial: "CC 002",
    shutterCode: "CC / JS-02",
    shortLabel: "JavaScript",
    summary:
      "Fundamental ES6+, functional & asynchronous programming, OOP, modularisasi kode, serta automated testing.",
    variant: "clear-holo",
    shellBg:
      "linear-gradient(145deg, rgba(168,200,224,0.46) 0%, rgba(92,126,154,0.36) 45%, rgba(44,68,90,0.52) 100%)",
    shellBorder: "rgba(219,234,254,0.48)",
    shellShadow: "0 28px 65px rgba(0,0,0,0.82), inset 0 1.5px 3px rgba(255,255,255,0.55)",
    shutterBg:
      "linear-gradient(110deg, #60a5fa 0%, #93c5fd 32%, #3b82f6 64%, #7dd3fc 100%)",
    shutterText: "#0b1930",
    shutterBorder: "rgba(224,242,254,0.7)",
    hdColor: "rgba(255,255,255,0.86)",
    ledColor: "#38bdf8",
    ledGlow: "0 0 8px #38bdf8",
    labelBg: "linear-gradient(160deg, #eef6fc 0%, #dcebf7 60%, #cfe2f2 100%)",
    labelBorder: "rgba(59,130,246,0.22)",
    labelText: "#0f294a",
    labelMuted: "rgba(15,41,74,0.62)",
    isLightLabel: true,
    accentHex: "#60a5fa",
  },
  {
    id: "cc-003",
    serial: "CC 003",
    shutterCode: "CC / WD-03",
    shortLabel: "Front-End Web",
    summary:
      "Manipulasi DOM interaktif, Browser Object Model, Event Handling, dan penyimpanan sisi klien berbasis Web Storage.",
    variant: "retro-beige",
    shellBg: "linear-gradient(155deg, #eae4d8 0%, #d8d0c0 52%, #c3b9a6 100%)",
    shellBorder: "rgba(255,255,255,0.65)",
    shellShadow: "0 28px 65px rgba(0,0,0,0.82), inset 0 1.5px 2px rgba(255,255,255,0.8)",
    shutterBg:
      "linear-gradient(108deg, #c25e2c 0%, #ea8c55 34%, #cf6a36 62%, #f1a473 100%)",
    shutterText: "#231209",
    shutterBorder: "rgba(255,224,200,0.65)",
    hdColor: "rgba(38,34,28,0.68)",
    ledColor: "#f97316",
    ledGlow: "0 0 8px #f97316",
    labelBg: "linear-gradient(160deg, #f8f5ee 0%, #efe9dc 60%, #e6decd 100%)",
    labelBorder: "rgba(40,35,28,0.16)",
    labelText: "#1c1915",
    labelMuted: "rgba(28,25,21,0.58)",
    isLightLabel: true,
    accentHex: "#ea8c55",
  },
  {
    id: "cc-004",
    serial: "CC 004",
    shutterCode: "CC / WB-04",
    shortLabel: "Dasar Web",
    summary:
      "Semantic HTML5, layout responsif Flexbox & CSS Grid modern, aksesibilitas antarmuka, dan struktur dokumen standar industri.",
    variant: "titanium",
    shellBg: "linear-gradient(155deg, #7c8490 0%, #565d68 48%, #3c424b 100%)",
    shellBorder: "rgba(255,255,255,0.34)",
    shellShadow: "0 28px 65px rgba(0,0,0,0.86), inset 0 1.5px 2px rgba(255,255,255,0.45)",
    shutterBg:
      "linear-gradient(110deg, #eab308 0%, #fde047 36%, #f59e0b 70%, #fef08a 100%)",
    shutterText: "#1f1804",
    shutterBorder: "rgba(254,249,195,0.75)",
    hdColor: "rgba(18,20,24,0.55)",
    ledColor: "#4ade80",
    ledGlow: "0 0 8px #4ade80",
    labelBg: "linear-gradient(160deg, #1b1f23 0%, #121518 58%, #0b0d0f 100%)",
    labelBorder: "rgba(255,255,255,0.14)",
    labelText: "#ffffff",
    labelMuted: "rgba(255,255,255,0.56)",
    isLightLabel: false,
    accentHex: "#facc15",
  },
  {
    id: "cc-005",
    serial: "CC 005",
    shutterCode: "CC / AI-05",
    shortLabel: "Dasar AI",
    summary:
      "Fondasi kecerdasan buatan, Machine Learning, Deep Learning, data pipeline, dan pemanfaatan Generative AI modern.",
    variant: "cobalt-violet",
    shellBg: "linear-gradient(155deg, #5145e5 0%, #3d32c4 52%, #2b2294 100%)",
    shellBorder: "rgba(196,181,253,0.42)",
    shellShadow: "0 28px 65px rgba(0,0,0,0.86), inset 0 1.5px 2px rgba(221,214,254,0.38)",
    shutterBg:
      "linear-gradient(118deg, #c084fc 0%, #f472b6 26%, #fde047 54%, #6ee7b7 78%, #60a5fa 100%)",
    shutterText: "#1a102b",
    shutterBorder: "rgba(255,255,255,0.7)",
    hdColor: "rgba(17,12,48,0.58)",
    ledColor: "#f43f5e",
    ledGlow: "0 0 8px #f43f5e",
    labelBg: "linear-gradient(160deg, #27173a 0%, #1a0f29 58%, #11091d 100%)",
    labelBorder: "rgba(192,132,252,0.22)",
    labelText: "#ffffff",
    labelMuted: "rgba(255,255,255,0.6)",
    isLightLabel: false,
    accentHex: "#c084fc",
  },
]

function mod(n: number, m: number) {
  return ((n % m) + m) % m
}

function WireframeGlobe({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 36 22" className="h-[15px] w-[25px]" aria-hidden="true">
      <ellipse cx="18" cy="11" rx="16.5" ry="9.5" fill="none" stroke={color} strokeWidth="1.25" />
      <ellipse cx="18" cy="11" rx="10.5" ry="9.5" fill="none" stroke={color} strokeWidth="1.1" />
      <ellipse cx="18" cy="11" rx="4.5" ry="9.5" fill="none" stroke={color} strokeWidth="1.1" />
      <line x1="1.5" y1="11" x2="34.5" y2="11" stroke={color} strokeWidth="1.15" />
      <path d="M 4.5 6.2 Q 18 8.8 31.5 6.2" fill="none" stroke={color} strokeWidth="1" />
      <path d="M 4.5 15.8 Q 18 13.2 31.5 15.8" fill="none" stroke={color} strokeWidth="1" />
    </svg>
  )
}

function HdMonogram({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 46 24" className="h-[18px] w-[34px]" aria-hidden="true">
      <path
        d="M 2 22 L 5 2 H 11 L 9.8 9.6 H 16.5 L 17.7 2 H 23.7 L 20.7 22 H 14.7 L 15.8 14.5 H 9.1 L 8 22 Z"
        fill={color}
      />
      <path
        d="M 26.5 22 L 29.5 2 H 40.5 C 43.8 2 45.2 4 44.7 7.2 L 43 17.2 C 42.5 20.2 40.4 22 37.2 22 Z M 33.4 17.2 H 36.6 C 37.4 17.2 37.9 16.7 38.1 15.8 L 39.3 8.2 C 39.4 7.3 39 6.8 38.1 6.8 H 34.9 Z"
        fill={color}
      />
    </svg>
  )
}

function BarcodeStrip({ color }: { color: string }) {
  const widths = [2.2, 1, 1.8, 3, 1, 2.2, 1.2, 1, 2.8, 1.2, 1.8, 1, 2.4, 1.2, 1, 2.2, 1.4, 2.6]
  return (
    <div className="flex h-[15px] items-stretch gap-[1.5px]" aria-hidden="true">
      {widths.map((w, i) => (
        <span
          key={i}
          style={{
            width: `${w}px`,
            backgroundColor: color,
            opacity: i % 3 === 0 ? 0.92 : 0.72,
          }}
        />
      ))}
    </div>
  )
}

interface CodingCampFloppySectionProps {
  certifications?: CertificationItem[]
}

export function CodingCampFloppySection({
  certifications = CERTIFICATIONS,
}: CodingCampFloppySectionProps) {
  const certList = certifications.length > 0 ? certifications : CERTIFICATIONS
  const sectionRef = React.useRef<HTMLElement | null>(null)
  const diskRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const scrimRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const sheenRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const tapeRefs = React.useRef<(HTMLDivElement | null)[]>([])

  const [activeIdx, setActiveIdx] = React.useState(0)
  const total = certList.length

  // True critically-damped spring physics + GPU-only transform/opacity loop (silky 120fps!)
  const animRef = React.useRef({
    pos: 0,
    vel: 0,
    targetPos: 0,
    hovering: false,
    rx: 0,
    ry: 0,
    trx: 0,
    try: 0,
    gx: 45,
    gy: 30,
    lastAutoStep: 0,
  })

  const stepToTarget = React.useCallback(
    (deltaSteps: number) => {
      const a = animRef.current
      a.targetPos = Math.round(a.targetPos) + deltaSteps
      a.lastAutoStep = performance.now()
      setActiveIdx(mod(Math.round(a.targetPos), total))
    },
    [total],
  )

  const handleNext = React.useCallback(() => stepToTarget(1), [stepToTarget])

  const triggerShuffleTo = React.useCallback(
    (idx: number) => {
      const a = animRef.current
      if (idx === mod(Math.round(a.targetPos), total)) return
      // Always take the shortest cyclic path from the LIVE animated position so rapid clicks never wind up extra turns
      const base = Math.round(a.pos)
      let delta = mod(idx - mod(base, total), total)
      if (delta > total / 2) delta -= total
      a.targetPos = base + delta
      a.lastAutoStep = performance.now()
      setActiveIdx(idx)
    },
    [total],
  )

  // Snappy critically-damped 100% GPU-composited spring loop: pauses off-screen, zero 3D clipping, instant response!
  React.useEffect(() => {
    const sectionEl = sectionRef.current
    let raf = 0
    let isVisible = true
    let last = performance.now()
    animRef.current.lastAutoStep = last
    const AUTO_INTERVAL_MS = 3600
    // Ultra-snappy critically-damped spring (zeta ≈ 1.0): settles crisply in ~220ms!
    const SPRING_STIFF = 220
    const SPRING_DAMP = 29.6
    let lastGx = -1
    let lastGy = -1
    const lastZ = new Array<number>(total).fill(-1)

    const tick = (now: number) => {
      if (!isVisible) {
        raf = 0
        return
      }
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const a = animRef.current

      const settled = Math.abs(a.targetPos - a.pos) < 0.002 && Math.abs(a.vel) < 0.01
      if (!a.hovering && settled && now - a.lastAutoStep >= AUTO_INTERVAL_MS) {
        a.targetPos = Math.round(a.targetPos) + 1
        a.lastAutoStep = now
        setActiveIdx(mod(Math.round(a.targetPos), total))
      }

      // Continuous spring integration (chains rapid clicks seamlessly with zero stutter!)
      const force = (a.targetPos - a.pos) * SPRING_STIFF - a.vel * SPRING_DAMP
      a.vel += force * dt
      a.pos += a.vel * dt
      if (Math.abs(a.targetPos - a.pos) < 0.0005 && Math.abs(a.vel) < 0.002) {
        a.pos = a.targetPos
        a.vel = 0
      }

      // Smooth damped hover tilt (subtle, never clips neighbor cards)
      const tiltRate = 1 - Math.exp(-dt * 14)
      const wantRx = a.hovering ? a.trx : 0
      const wantRy = a.hovering ? a.try : 0
      a.rx += (wantRx - a.rx) * tiltRate
      a.ry += (wantRy - a.ry) * tiltRate

      const gradChanged = a.gx !== lastGx || a.gy !== lastGy
      const sheenBg = gradChanged
        ? `radial-gradient(circle at ${a.gx}% ${a.gy}%, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.08) 32%, transparent 65%)`
        : ""
      if (gradChanged) {
        lastGx = a.gx
        lastGy = a.gy
      }

      for (let i = 0; i < total; i++) {
        const el = diskRefs.current[i]
        if (!el) continue

        // Continuous cyclic slot u in [0, 5):
        // u in [0, 4]  -> fanned smoothly from front (0) to back (4) with strict non-overlapping z-index
        // u in (4, 5)  -> front disk peels off smoothly -> vanishes at s=0.48 -> slides into back slot u=4!
        const u = mod(i - a.pos, total)

        let x = 0
        let y = 0
        let rotZ = 0
        let scale = 1
        let zIndex = 10
        let opacity = 1
        let dimOpacity = 0
        let frontWeight = 0

        if (u <= 4) {
          x = 6 - u * 11.5
          y = 8 - u * 27.5
          rotZ = 4.8 - u * 5.9
          scale = 1.0 - u * 0.035
          zIndex = Math.round(500 - u * 100)
          opacity = 1
          dimOpacity = Math.min(0.24, u * 0.055)
          frontWeight = Math.max(0, 1 - u * 1.6)
        } else {
          // 2-stage invisible-handoff tuck (1:1 1080x1350.mp4 seamless loop — ZERO z-index pop!)
          const s = total - u // 0 (leaving front) -> 1 (arriving at back slot u=4)
          if (s < 0.48) {
            // Stage 1: peel cleanly off front downward-right & dissolve smoothly to 0
            const t = s / 0.48
            const ease = t * t * (3 - 2 * t)
            x = 6 + ease * 36
            y = 8 + ease * 58
            rotZ = 4.8 + ease * 7.5
            scale = 1.0 + ease * 0.03
            zIndex = 560
            opacity = Math.max(0, 1 - ease)
            dimOpacity = 0
            frontWeight = Math.max(0, 1 - ease * 1.4)
          } else {
            // Stage 2: emerge cleanly from behind back slot & slide into u=4
            const t = (s - 0.48) / 0.52
            const ease = t * t * (3 - 2 * t)
            x = -54 + (-40 - -54) * ease
            y = -126 + (-102 - -126) * ease
            rotZ = -22 + (-18.8 - -22) * ease
            scale = 0.82 + (0.86 - 0.82) * ease
            zIndex = 40
            opacity = Math.min(1, ease)
            dimOpacity = 0.22
            frontWeight = 0
          }
        }

        const rx = a.rx * frontWeight
        const ry = a.ry * frontWeight

        if (lastZ[i] !== zIndex) {
          lastZ[i] = zIndex
          el.style.zIndex = String(zIndex)
        }
        el.style.opacity = opacity.toFixed(3)
        // Perspective per card (NO shared preserve-3d parent) -> mathematically impossible for cards to clip/tembus!
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`

        const scrimEl = scrimRefs.current[i]
        if (scrimEl) {
          scrimEl.style.opacity = dimOpacity.toFixed(3)
        }

        const sheenEl = sheenRefs.current[i]
        if (sheenEl) {
          const op = frontWeight * (a.hovering ? 0.34 : 0.14)
          sheenEl.style.opacity = op.toFixed(3)
          if (gradChanged) {
            sheenEl.style.background = sheenBg
          }
        }

        const tapeEl = tapeRefs.current[i]
        if (tapeEl) {
          const tapeOp = 0.24 + frontWeight * 0.58
          const tapeShift = (1 - frontWeight) * 16 + (a.gy - 30) * 0.22 * frontWeight
          tapeEl.style.opacity = tapeOp.toFixed(3)
          tapeEl.style.transform = `translateY(${tapeShift.toFixed(1)}%)`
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
          animRef.current.lastAutoStep = last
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
    if (sectionEl) io.observe(sectionEl)

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [total])

  const handleDeckMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const nx = (e.clientX - r.left) / r.width
    const ny = (e.clientY - r.top) / r.height
    const a = animRef.current
    a.hovering = true
    a.trx = (0.5 - ny) * 9
    a.try = (nx - 0.5) * 11
    a.gx = Math.round(nx * 100)
    a.gy = Math.round(ny * 100)
  }

  const handleDeckLeave = () => {
    const a = animRef.current
    a.hovering = false
    a.lastAutoStep = performance.now()
  }

  const safeActiveIdx = mod(activeIdx, total)
  const activeCert = certList[safeActiveIdx]
  const activeTheme = FLOPPY_THEMES[safeActiveIdx % FLOPPY_THEMES.length]

  return (
    <section
      ref={sectionRef}
      id="certifications"
      aria-label="Certifications — Coding Camp powered by DBS Foundation"
      className="relative mx-auto mt-3 w-full max-w-[1800px] overflow-hidden rounded-[24px] border border-white/[0.06] bg-gradient-to-b from-[#101010] to-[#020202] px-5 py-7 sm:mt-4 sm:px-8 sm:py-9"
    >
      {/* Signature ambient emerald-to-cobalt glow matching Bento hero & project rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/3 h-[280px] w-[75%] -translate-x-1/2 opacity-60 blur-[96px]"
        style={{
          background:
            "linear-gradient(90deg, #3ade42 0%, rgba(16, 130, 118, 0.72) 48%, #053c73 100%)",
        }}
      />

      {/* Subtle dot-grid matrix */}
      <div
        aria-hidden="true"
        className="pass-dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_88%)]"
      />

      {/* Top Section Header with Official Coding Camp powered by DBS Foundation Logo */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#3ade42] uppercase">
            Certifications · 222+ Hours
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3.5">
            <img
              src="/images/orgs/coding-camp-dbs-white.png"
              alt="Coding Camp powered by DBS Foundation"
              className="h-[34px] w-auto object-contain sm:h-[40px]"
            />
          </div>
        </div>
      </div>

      {/* Main 2-Column Stage: Left 1:1 5-Disk 3.5" 2HD Floppy Stack | Right Certificate Details & Track Selector */}
      <div className="relative z-10 mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        {/* ================= LEFT: 1:1 1080x1350.mp4 5-DISK FAN-STACKED 3.5" 2HD FLOPPY DECK ================= */}
        <div
          onPointerMove={handleDeckMove}
          onPointerLeave={handleDeckLeave}
          className="relative flex h-[430px] w-full items-center justify-center select-none sm:h-[480px] lg:col-span-6 lg:h-[510px]"
        >
          {/* Ambient color halo synced to the front active floppy disk */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-22 blur-[78px] transition-colors duration-700"
            style={{ backgroundColor: activeTheme.accentHex }}
          />

          <div className="relative mt-16 h-[324px] w-[314px] sm:mt-20 sm:h-[354px] sm:w-[342px]">
            {certList.map((cert, idx) => {
              const theme = FLOPPY_THEMES[idx % FLOPPY_THEMES.length]
              const serialCode = `CC ${String(idx + 1).padStart(3, "0")}`
              const isClearHolo = theme.variant === "clear-holo"
              const isTitanium = theme.variant === "titanium"

              return (
                <button
                  key={`${cert.title}-${idx}`}
                  ref={(el) => {
                    diskRefs.current[idx] = el
                  }}
                  type="button"
                  onPointerDown={(e) => {
                    if (e.button === 0) {
                      e.preventDefault()
                      if (idx === activeIdx) handleNext()
                      else triggerShuffleTo(idx)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      if (idx === activeIdx) handleNext()
                      else triggerShuffleTo(idx)
                    }
                  }}
                  aria-label={`${cert.title} (${cert.hours}) — click to ${idx === activeIdx ? "cycle next disk" : "bring to front"}`}
                  className="group/disk absolute inset-0 cursor-pointer text-left outline-none"
                  style={{
                    willChange: "transform, opacity",
                  }}
                >
                  {/* ================= 3.5" 2HD CHAMFERED FLOPPY DISK SHELL ================= */}
                  <div
                    className="relative h-full w-full overflow-hidden rounded-[12px]"
                    style={{
                      clipPath:
                        "polygon(0 0, calc(100% - 26px) 0, 100% 26px, 100% 100%, 0 100%)",
                      background: theme.shellBg,
                      boxShadow: theme.shellShadow,
                      border: `1.5px solid ${theme.shellBorder}`,
                    }}
                  >
                    {/* Clear-Holo Disk (#2): Visible Internal Iridescent Magnetic CD/Platter Disc */}
                    {isClearHolo && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[54%] left-1/2 h-[292px] w-[292px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-85"
                          style={{
                            background:
                              "conic-gradient(from 35deg, rgba(16,24,36,0.72), rgba(56,189,248,0.55) 48deg, rgba(192,132,252,0.55) 95deg, rgba(74,222,128,0.52) 145deg, rgba(250,204,21,0.48) 195deg, rgba(244,114,182,0.55) 255deg, rgba(56,189,248,0.52) 315deg, rgba(16,24,36,0.72))",
                            border: "2px solid rgba(255,255,255,0.4)",
                            boxShadow: "inset 0 0 24px rgba(0,0,0,0.45)",
                          }}
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[54%] left-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25"
                        />
                      </>
                    )}

                    {/* Brushed Metal Surface Texture for Titanium Disk (#4) */}
                    {isTitanium && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-25"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(0deg, rgba(255,255,255,0.16) 0px, rgba(255,255,255,0.16) 1px, transparent 1px, transparent 3px)",
                        }}
                      />
                    )}

                    {/* Top Recessed Shutter Track Channel */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 left-[14%] h-[36.5%] w-[61%] rounded-b-[7px] border-x border-b border-black/35 bg-black/22 shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)]"
                    />

                    {/* Top-Left Molded Direction Arrow + 5-Bar Grip Indicator */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[11px] left-[11px] flex items-center gap-2.5"
                    >
                      <span
                        className="block h-0 w-0"
                        style={{
                          borderLeft: "4px solid transparent",
                          borderRight: "4px solid transparent",
                          borderBottom: `6px solid ${theme.hdColor}`,
                        }}
                      />
                      <div className="flex h-[13px] items-center gap-[2px] rounded-[2px] border border-black/45 bg-black/30 px-[3px]">
                        {[0, 1, 2, 3, 4].map((bar) => (
                          <span key={bar} className="h-[8px] w-[2px] bg-white/40" />
                        ))}
                      </div>
                    </div>

                    {/* ================= SLIDING BRUSHED-METAL SHUTTER ================= */}
                    <div
                      className="absolute top-[-1px] left-[22%] z-20 h-[36.5%] w-[47.5%] overflow-hidden rounded-b-[7px]"
                      style={{
                        background: theme.shutterBg,
                        borderLeft: `1px solid ${theme.shutterBorder}`,
                        borderRight: `1px solid ${theme.shutterBorder}`,
                        borderBottom: `1px solid ${theme.shutterBorder}`,
                        boxShadow:
                          "0 6px 14px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.65)",
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-22"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(0deg, rgba(255,255,255,0.45) 0px, rgba(255,255,255,0.45) 1px, transparent 1px, transparent 2.5px)",
                        }}
                      />

                      <div
                        className="relative z-10 flex h-full w-[62%] flex-col justify-between px-2.5 pt-2.5 pb-2"
                        style={{ color: theme.shutterText }}
                      >
                        <WireframeGlobe color={theme.shutterText} />
                        <div>
                          <p className="font-mono text-[8.5px] leading-none font-extrabold tracking-[0.04em]">
                            3.5&quot; 2HD
                          </p>
                          <p className="mt-0.5 font-mono text-[6.5px] leading-none font-bold opacity-75">
                            {theme.shutterCode}
                          </p>
                        </div>
                      </div>

                      {/* Shutter Read/Write Magnetic Window with Smooth 60fps Iridescent Tape Glint */}
                      <div
                        aria-hidden="true"
                        className="absolute top-[13%] right-[11%] bottom-[13%] w-[24%] overflow-hidden rounded-[2.5px] border border-black/55 bg-[#090b0f] shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)]"
                      >
                        <div
                          ref={(el) => {
                            tapeRefs.current[idx] = el
                          }}
                          className="absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(180deg, rgba(16,18,22,0.92) 8%, rgba(56,189,248,0.65) 26%, rgba(168,85,247,0.72) 42%, rgba(244,114,182,0.75) 56%, rgba(250,204,21,0.7) 70%, rgba(52,211,153,0.65) 84%, rgba(16,18,22,0.94) 96%)",
                            opacity: 0.24,
                          }}
                        />
                        <div
                          className="absolute inset-0 opacity-35"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(0deg, rgba(0,0,0,0.65) 0px, rgba(0,0,0,0.65) 1px, transparent 1px, transparent 3px)",
                          }}
                        />
                      </div>
                    </div>

                    {/* Top-Right Molded HD Emblem + Glowing Status LED Bar */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[18px] right-[18px] flex flex-col items-end gap-2.5"
                    >
                      <HdMonogram color={theme.hdColor} />
                      {isTitanium && (
                        <div
                          className="h-[14px] w-[28px] opacity-45"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(-45deg, #000 0px, #000 2px, transparent 2px, transparent 4.5px)",
                          }}
                        />
                      )}
                      <div className="mt-1 flex items-center gap-1 rounded-full bg-black/35 px-1.5 py-[3px]">
                        <span
                          className="h-[3.5px] w-[14px] rounded-full"
                          style={{
                            backgroundColor: theme.ledColor,
                            boxShadow: theme.ledGlow,
                          }}
                        />
                        <span className="h-[2.5px] w-[2.5px] rounded-full bg-white/40" />
                        <span className="h-[2.5px] w-[2.5px] rounded-full bg-white/30" />
                        <span className="h-[2.5px] w-[2.5px] rounded-full bg-white/20" />
                      </div>
                    </div>

                    {/* Side Molded Grip Ridges (or Amber LED Strips on Titanium Disk #4) */}
                    {isTitanium ? (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[46%] left-[8px] h-[52px] w-[4px] rounded-full bg-[#fbbf24] shadow-[0_0_10px_#f59e0b]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute top-[46%] right-[8px] h-[52px] w-[4px] rounded-full bg-[#fbbf24] shadow-[0_0_10px_#f59e0b]"
                        />
                      </>
                    ) : (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute bottom-[22%] left-[8px] flex flex-col gap-[3px] opacity-35"
                        >
                          {[0, 1, 2, 3, 4, 5].map((r) => (
                            <span key={r} className="h-[1.5px] w-[9px] rounded-full bg-black" />
                          ))}
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute right-[8px] bottom-[22%] flex flex-col gap-[3px] opacity-35"
                        >
                          {[0, 1, 2, 3, 4, 5].map((r) => (
                            <span key={r} className="h-[1.5px] w-[9px] rounded-full bg-black" />
                          ))}
                        </div>
                      </>
                    )}

                    {/* Write-Protect Square Corner Notches */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-[14px] left-[10px] h-[11px] w-[9px] rounded-[2px] border border-white/15 bg-black/55 shadow-inner"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[10px] bottom-[14px] h-[11px] w-[9px] rounded-[2px] border border-white/15 bg-black/55 shadow-inner"
                    />

                    {/* ================= RECESSED BOTTOM CERTIFICATE LABEL STICKER ================= */}
                    <div
                      className="absolute right-[7.5%] bottom-[4.8%] left-[7.5%] z-10 flex h-[54%] flex-col justify-between overflow-hidden rounded-[8px] px-4 py-3"
                      style={{
                        background: theme.labelBg,
                        border: `1px solid ${theme.labelBorder}`,
                        boxShadow: "inset 0 2px 8px rgba(0,0,0,0.35), 0 1px 0 rgba(255,255,255,0.12)",
                      }}
                    >
                      {isClearHolo ? (
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 opacity-35"
                          style={{
                            backgroundImage:
                              "linear-gradient(to right, rgba(37,99,235,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(37,99,235,0.16) 1px, transparent 1px)",
                            backgroundSize: "16px 16px",
                          }}
                        />
                      ) : (
                        <svg
                          viewBox="0 0 280 160"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
                        >
                          <path
                            d="M -10 92 Q 70 36 140 82 T 290 72"
                            fill="none"
                            stroke={theme.labelText}
                            strokeWidth="1"
                          />
                          <path
                            d="M -10 104 Q 70 48 140 94 T 290 84"
                            fill="none"
                            stroke={theme.labelText}
                            strokeWidth="0.7"
                          />
                        </svg>
                      )}

                      <div
                        className="relative z-10 flex items-center justify-between font-mono text-[10px] leading-none"
                        style={{ color: theme.labelMuted }}
                      >
                        <span>+</span>
                        <span className="font-semibold tracking-[0.14em] uppercase">
                          {cert.hours} · {cert.date}
                        </span>
                        <span>+</span>
                      </div>

                      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-1">
                        <img
                          src={
                            theme.isLightLabel
                              ? "/images/orgs/coding-camp-dbs.png"
                              : "/images/orgs/coding-camp-dbs-white.png"
                          }
                          alt="Coding Camp powered by DBS Foundation"
                          draggable={false}
                          className="h-[36px] w-auto max-w-[88%] object-contain sm:h-[40px]"
                        />
                      </div>

                      <div className="relative z-10 flex items-end justify-between gap-2">
                        <div className="min-w-0">
                          <p
                            className="truncate text-[15px] leading-none font-bold tracking-[-0.03em] sm:text-[16.5px]"
                            style={{ color: theme.labelText }}
                          >
                            {idx < FLOPPY_THEMES.length ? theme.shortLabel : cert.title}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <BarcodeStrip color={theme.labelText} />
                          <span
                            className="font-mono text-[9.5px] font-bold tracking-[0.06em]"
                            style={{ color: theme.labelText }}
                          >
                            {serialCode}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* GPU-accelerated depth dim scrim (replaces heavy per-frame CSS filter: brightness!) */}
                    <div
                      ref={(el) => {
                        scrimRefs.current[idx] = el
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-25 bg-black"
                      style={{ opacity: 0 }}
                    />

                    {/* Smooth 60fps Dynamic Specular Sheen */}
                    <div
                      ref={(el) => {
                        sheenRefs.current[idx] = el
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-30 mix-blend-screen"
                      style={{ opacity: 0 }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* ================= RIGHT: ACTIVE CERTIFICATE SPOTLIGHT + 5-DISK SELECTOR LIST ================= */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* Active Certificate Spotlight Card */}
          <div className="rounded-[20px] border border-white/10 bg-[#141518]/90 p-5 transition-colors duration-300 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 font-mono text-[11px] font-semibold text-[#3ade42]">
                {activeCert.hours} · {activeCert.date}
              </span>
              <a
                href={activeCert.certificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-bold text-black transition-colors hover:bg-white/90"
              >
                Lihat Sertifikat
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <a
              href={activeCert.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/title mt-3 block"
            >
              <h3 className="text-[22px] leading-[1.2] font-bold tracking-[-0.03em] text-white transition-colors group-hover/title:text-[#3ade42] sm:text-[26px]">
                {activeCert.title}
              </h3>
            </a>
            <p className="mt-1.5 text-[13px] font-medium text-white/50">{activeCert.issuer}</p>
            <p className="mt-3 text-[14px] leading-[1.58] text-white/75">{activeTheme.summary}</p>
          </div>

          {/* 5-Disk Interactive Selector List (full-row 0ms pointerdown hit target!) */}
          <div className="space-y-2">
            {certList.map((cert, idx) => {
              const isActive = idx === safeActiveIdx
              return (
                <div
                  key={`${cert.title}-${idx}`}
                  role="button"
                  tabIndex={0}
                  onPointerDown={(e) => {
                    if (e.button === 0) {
                      triggerShuffleTo(idx)
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      triggerShuffleTo(idx)
                    }
                  }}
                  className={
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[14px] border px-4 py-3 select-none transition-colors duration-150 active:scale-[0.99] " +
                    (isActive
                      ? "border-white/24 bg-white/[0.09]"
                      : "border-white/[0.06] bg-white/[0.025] hover:border-white/15 hover:bg-white/[0.06]")
                  }
                >
                  <span
                    className={
                      "min-w-0 flex-1 truncate text-[13.5px] font-semibold transition-colors duration-150 " +
                      (isActive ? "text-white" : "text-white/72")
                    }
                  >
                    {cert.title}
                  </span>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="font-mono text-[11px] font-semibold text-white/50">
                      {cert.hours}
                    </span>
                    <a
                      href={cert.certificateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`Buka sertifikat ${cert.title}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-white/70 transition-colors hover:border-white/30 hover:bg-white hover:text-black"
                    >
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
