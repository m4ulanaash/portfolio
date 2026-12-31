"use client"

import * as React from "react"

export function LocationClockCard() {
  const [timeStr, setTimeStr] = React.useState("--:--")

  React.useEffect(() => {
    const formatBogorTime = () => {
      try {
        return new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date())
      } catch {
        return "23:40"
      }
    }

    setTimeStr(formatBogorTime())
    const id = window.setInterval(() => setTimeStr(formatBogorTime()), 10000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="relative flex h-[96px] w-full shrink-0 items-center justify-between overflow-hidden rounded-[24px] border border-white/[0.06] bg-[#101010] px-6">
      {/* Left: City & Live Local Time */}
      <div className="relative z-10 flex flex-col gap-1">
        <p className="text-[18px] leading-[1.2] font-bold tracking-[-0.02em] text-white">
          Bogor, ID
        </p>
        <p className="flex items-center gap-2 text-[13.5px] leading-[1.3] text-white/50">
          <span className="tabular-nums">{timeStr} GMT+7</span>
          <span>Local time</span>
        </p>
      </div>

      {/* Right: Dark Monochrome Stylized Vector Map of Bogor + Glowing Center Pin */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-full w-[58%] overflow-hidden"
      >
        <svg
          viewBox="0 0 260 110"
          className="h-full w-full object-cover opacity-80"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Dark map terrain */}
          <rect width="260" height="110" fill="#141414" />
          {/* Ciliwung / Cisadane curved riverways */}
          <path
            d="M28 -5 C52 24 44 52 74 78 C92 94 114 98 134 115"
            fill="none"
            stroke="#060606"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M172 -8 C164 26 184 48 166 76 C154 94 166 105 182 118"
            fill="none"
            stroke="#080808"
            strokeWidth="9"
            strokeLinecap="round"
          />
          {/* Subtle city blocks / Kebun Raya organic contour */}
          <ellipse cx="146" cy="54" rx="34" ry="24" fill="#1b1b1b" />
          {/* Arterial roads */}
          <g stroke="#2c2c2c" strokeWidth="1.6" fill="none" strokeLinecap="round">
            <path d="M10 22 L92 38 L148 54 L224 40 L265 48" />
            <path d="M24 88 L88 68 L148 54 L204 82 L258 94" />
            <path d="M74 -4 L96 42 L114 114" />
            <path d="M138 -6 L148 54 L142 114" />
            <path d="M196 -6 L186 48 L216 114" />
            <path d="M56 12 L148 54 L236 14" />
          </g>
          {/* Fine secondary street grid */}
          <g stroke="#232323" strokeWidth="0.9" fill="none">
            <path d="M62 50 L118 42" />
            <path d="M102 22 L166 30" />
            <path d="M126 78 L188 68" />
            <path d="M168 32 L228 62" />
            <path d="M84 92 L152 84" />
            <path d="M174 16 L246 28" />
            <path d="M40 66 L98 56" />
          </g>
        </svg>

        {/* Smooth fade into #101010 on the left edge */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #101010 0%, rgba(16,16,16,0.72) 26%, rgba(16,16,16,0.08) 65%, rgba(16,16,16,0.22) 100%)",
          }}
        />

        {/* Pulsing glowing white city dot (exact Axi Moris map pin) */}
        <div className="absolute top-1/2 left-[60%] -translate-x-1/2 -translate-y-1/2">
          <div
            className="animate-pulse-halo flex h-[50px] w-[50px] items-center justify-center rounded-full"
            style={{
              background:
                "radial-gradient(50% 50% at 50% 50%, rgba(255, 255, 255, 0.34) 0%, rgba(171, 171, 171, 0) 100%)",
            }}
          >
            <span className="h-[11px] w-[11px] rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]" />
          </div>
        </div>
      </div>
    </div>
  )
}
