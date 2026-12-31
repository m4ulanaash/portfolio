"use client"

import * as React from "react"
import { Layers, Mail, MessageCircle } from "lucide-react"
import { PROFILE } from "@/data/portfolio"
import type { CmsProfile } from "@/lib/cms/types"

interface HoneycombSocialsProps {
  onOpenContact: () => void
  onOpenCV: () => void
  profile?: CmsProfile
}

function GithubGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedinGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  )
}

interface HexCellProps {
  x: number
  y: number
  label: string
  href?: string
  onClick?: () => void
  isCenter?: boolean
  children: React.ReactNode
}

const HEX_CLIP = "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)"

function HexCell({ x, y, label, href, onClick, isCenter, children }: HexCellProps) {
  const sharedClass =
    "group absolute flex flex-col items-center justify-center transition-all duration-200 focus-visible:outline-none"

  const inner = (
    <div
      className={
        "relative flex h-full w-full flex-col items-center justify-center transition-all duration-200 " +
        (isCenter
          ? "bg-white/[0.03] group-hover:bg-white/[0.09]"
          : "bg-white/[0.015] group-hover:bg-white/[0.08]")
      }
      style={{ clipPath: HEX_CLIP }}
    >
      {/* Crisp hairline hex outline */}
      <svg
        viewBox="0 0 100 115.47"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <polygon
          points="50,1 99,29.5 99,86 50,114.47 1,86 1,29.5"
          fill="none"
          stroke={isCenter ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.08)"}
          strokeWidth="1.2"
          className="transition-colors duration-200 group-hover:stroke-white/30"
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center justify-center gap-1.5 transition-transform duration-200 group-hover:scale-105">
        {children}
      </div>
    </div>
  )

  const style: React.CSSProperties = {
    width: "96px",
    height: "110px",
    left: `calc(50% + ${x}px - 48px)`,
    top: `calc(50% + ${y}px - 55px)`,
  }

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        style={style}
        className={sharedClass}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      style={style}
      className={`${sharedClass} cursor-pointer`}
    >
      {inner}
    </button>
  )
}

export function HoneycombSocials({ onOpenContact, onOpenCV, profile }: HoneycombSocialsProps) {
  const activeProfile = profile ?? PROFILE
  // Exact pointy-top hex offsets for width=96, height=110 (dx=96, rowY=83)
  const dx = 98
  const hx = 49
  const ry = 85

  return (
    <div className="relative flex aspect-square w-full shrink-0 items-center justify-center overflow-hidden rounded-[24px] border border-white/[0.06] bg-[#101010] lg:aspect-auto lg:min-h-0 lg:flex-1">
      {/* Subtle ambient deep indigo-emerald corner sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 h-44 w-44 rounded-full opacity-30 blur-[70px]"
        style={{
          background: "linear-gradient(135deg, #053c73 0%, #3ade42 100%)",
        }}
      />

      {/* Radial vignette so outer hex wireframes dissolve softly like Axi Moris */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 45%, rgba(16,16,16,0.92) 96%)",
        }}
      />

      <div className="relative h-[300px] w-[300px] scale-[0.94] sm:scale-100">
        {/* Top Row: GitHub & Instagram */}
        <HexCell x={-hx} y={-ry} label="GitHub — m4ulanaash" href={activeProfile.github}>
          <GithubGlyph className="h-[23px] w-[23px] text-white/90 transition-colors group-hover:text-white" />
        </HexCell>

        <HexCell x={hx} y={-ry} label="Instagram — @m4ulanaa.sh" href={activeProfile.instagram}>
          <InstagramGlyph className="h-[23px] w-[23px] text-white/90 transition-colors group-hover:text-white" />
        </HexCell>

        {/* Middle Row: WhatsApp, Iridescent Center Orb (Profile/CV), AI Stack */}
        <HexCell x={-dx} y={0} label="WhatsApp" href={activeProfile.phoneHref}>
          <MessageCircle className="h-[23px] w-[23px] text-white/90 transition-colors group-hover:text-white" />
        </HexCell>

        <HexCell x={0} y={0} label="View Full CV & Certifications" onClick={onOpenCV} isCenter>
          {/* Signature iridescent glossy sphere matching Axi Moris center hex */}
          <span
            className="h-9 w-9 rounded-full shadow-[0_0_22px_rgba(99,102,241,0.5)] transition-transform duration-300 group-hover:scale-110"
            style={{
              background:
                "conic-gradient(from 140deg at 50% 50%, #3ade42 0deg, #00d2ff 95deg, #7c3aed 195deg, #ff3cac 285deg, #3ade42 360deg)",
              boxShadow:
                "inset -4px -5px 10px rgba(0,0,0,0.45), inset 4px 4px 8px rgba(255,255,255,0.45), 0 0 22px rgba(58,222,66,0.28)",
            }}
          />
          <span className="text-[11px] font-medium tracking-[-0.01em] text-white/60 transition-colors group-hover:text-white">
            Profile
          </span>
        </HexCell>

        <HexCell x={dx} y={0} label="Tech & Stack" onClick={onOpenCV}>
          <Layers className="h-[22px] w-[22px] text-white/90 transition-colors group-hover:text-white" />
        </HexCell>

        {/* Bottom Row: LinkedIn & Email */}
        <HexCell x={-hx} y={ry} label="LinkedIn — maulanash1711" href={activeProfile.linkedin}>
          <LinkedinGlyph className="h-[23px] w-[23px] text-white/90 transition-colors group-hover:text-white" />
        </HexCell>

        <HexCell x={hx} y={ry} label="Send Email" onClick={onOpenContact}>
          <Mail className="h-[22px] w-[22px] text-white/90 transition-colors group-hover:text-white" />
        </HexCell>
      </div>
    </div>
  )
}
