"use client"

import * as React from "react"

const LINE_ONE = Array.from("Hello!")
const LINE_TWO = Array.from("I'm Maulana")

/**
 * Ultra-Smooth 120fps Typographic Intro Preloader ("@m4ulanash / Hello! / I'm Maulana"):
 * - 100% GPU-composited transform + opacity ONLY (zero CSS filter: blur() -> zero stutter or missing glyphs!)
 * - Waits until after initial hydration + WebGL setup frames settle before sliding the curtain upward,
 *   so the 760ms upward curtain sweep never drops a single frame.
 */
export function IntroPreloader() {
  const [phase, setPhase] = React.useState<"showing" | "exiting" | "done">("showing")
  const exitedRef = React.useRef(false)

  const triggerExit = React.useCallback(() => {
    if (exitedRef.current) return
    exitedRef.current = true
    setPhase("exiting")
  }, [])

  React.useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    if (reduced) {
      setPhase("done")
      return
    }

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    let holdTimer = 0
    let raf1 = 0
    let raf2 = 0

    // Wait 2 painted frames AFTER React hydration & WebGL init so the main thread is 100% idle when the curtain lifts!
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        holdTimer = window.setTimeout(() => {
          triggerExit()
        }, 1250)
      })
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        triggerExit()
      }
    }
    window.addEventListener("keydown", onKey)

    return () => {
      cancelAnimationFrame(raf1)
      cancelAnimationFrame(raf2)
      window.clearTimeout(holdTimer)
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [triggerExit])

  // Unmount completely after the 780ms GPU curtain glide finishes
  React.useEffect(() => {
    if (phase !== "exiting") return
    document.body.style.overflow = ""
    const doneTimer = window.setTimeout(() => {
      setPhase("done")
    }, 820)
    return () => window.clearTimeout(doneTimer)
  }, [phase])

  if (phase === "done") return null

  const isExiting = phase === "exiting"

  return (
    <div
      role="status"
      aria-label="Loading Maulana Syarif Hidayatullah portfolio"
      onClick={triggerExit}
      className="fixed inset-0 z-[9999] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#040405] px-6 select-none"
      style={{
        transform: isExiting ? "translate3d(0, -100%, 0)" : "translate3d(0, 0, 0)",
        transition: "transform 780ms cubic-bezier(0.76, 0, 0.24, 1)",
        willChange: "transform",
      }}
    >
      {/* Pure gradient emerald-to-cobalt ambient wash (zero CSS filter: blur -> buttery 120fps slide!) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 48% at 34% -6%, rgba(58, 222, 66, 0.26) 0%, rgba(16, 130, 118, 0.14) 42%, transparent 74%), radial-gradient(ellipse 65% 48% at 68% -4%, rgba(5, 60, 115, 0.34) 0%, transparent 72%)",
        }}
      />

      {/* Subtle crosshair dot matrix matching Digital Pass */}
      <div
        aria-hidden="true"
        className="pass-dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_80%)]"
      />

      {/* Center Typographic Reveal Stage */}
      <div
        className="relative z-10 flex flex-col items-center text-center"
        style={{
          transform: isExiting ? "translate3d(0, -28px, 0)" : "translate3d(0, 0, 0)",
          opacity: isExiting ? 0 : 1,
          transition:
            "transform 420ms cubic-bezier(0.4, 0, 0.2, 1), opacity 340ms cubic-bezier(0.4, 0, 0.2, 1)",
          willChange: "transform, opacity",
        }}
      >
        {/* Clean bare @m4ulanash handle (no pill box, no green dot) */}
        <p className="animate-intro-eyebrow mb-4 font-mono text-[12px] font-semibold tracking-[0.18em] text-white/60">
          @m4ulanash
        </p>

        {/* Line 1: Masked Display "Hello!" pure-GPU upward character reveal */}
        <h2 className="overflow-hidden py-1 text-[66px] leading-[1.02] font-bold tracking-[-0.055em] text-white sm:text-[86px] md:text-[102px]">
          {LINE_ONE.map((ch, i) => (
            <span
              key={i}
              className="animate-intro-char"
              style={{ animationDelay: `${80 + i * 42}ms` }}
            >
              {ch}
            </span>
          ))}
        </h2>

        {/* Line 2: Masked Sub-reveal "I'm Maulana" */}
        <p className="mt-1.5 overflow-hidden py-0.5 text-[26px] leading-[1.15] font-bold tracking-[-0.04em] text-white/82 sm:text-[34px]">
          {LINE_TWO.map((ch, i) => (
            <span
              key={i}
              className="animate-intro-char"
              style={{ animationDelay: `${300 + i * 28}ms` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </p>

        {/* Minimal Emerald-to-White Progress Hairline */}
        <div className="mt-8 h-[2px] w-[144px] overflow-hidden rounded-full bg-white/12">
          <div
            className="animate-intro-bar h-full w-full rounded-full"
            style={{
              background: "linear-gradient(90deg, #3ade42 0%, #7dd3fc 58%, #ffffff 100%)",
            }}
          />
        </div>
      </div>
    </div>
  )
}
