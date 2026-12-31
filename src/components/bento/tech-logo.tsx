"use client"

import * as React from "react"
import {
  siCloudflare,
  siCloudflarepages,
  siCloudflareworkers,
  siCss,
  siDocker,
  siDrizzle,
  siGit,
  siGithub,
  siGodotengine,
  siGooglesearchconsole,
  siHtml5,
  siJavascript,
  siLighthouse,
  siNextdotjs,
  siNodedotjs,
  siOpencv,
  siPostgresql,
  siPrisma,
  siPython,
  siReact,
  siSanity,
  siSupabase,
  siTailwindcss,
  siTypescript,
  siVercel,
  siVitest,
  siZod,
  type SimpleIcon,
} from "simple-icons"
import { Braces, Image as ImageIcon, Radio, ShieldCheck, Wand2, Webhook } from "lucide-react"

interface TechLogoMeta {
  icon?: SimpleIcon
  color: string
  docsUrl: string
  custom?: "gemini" | "vscode" | "rbac" | "rest" | "udp" | "prompt" | "structured" | "webp"
}

function resolveTechMeta(rawName: string): TechLogoMeta {
  const n = rawName.toLowerCase()

  if (n.includes("next"))
    return { icon: siNextdotjs, color: "#FFFFFF", docsUrl: "https://nextjs.org/docs" }
  if (n.includes("react"))
    return { icon: siReact, color: "#61DAFB", docsUrl: "https://react.dev/learn" }
  if (n.includes("typescript"))
    return { icon: siTypescript, color: "#3178C6", docsUrl: "https://www.typescriptlang.org/docs/" }
  if (n.includes("javascript"))
    return {
      icon: siJavascript,
      color: "#F7DF1E",
      docsUrl: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
    }
  if (n.includes("tailwind"))
    return { icon: siTailwindcss, color: "#06B6D4", docsUrl: "https://tailwindcss.com/docs" }
  if (n.includes("html"))
    return {
      icon: siHtml5,
      color: "#E34F26",
      docsUrl: "https://developer.mozilla.org/en-US/docs/Web/HTML",
    }
  if (n.includes("css"))
    return {
      icon: siCss,
      color: "#663399",
      docsUrl: "https://developer.mozilla.org/en-US/docs/Web/CSS",
    }
  if (n.includes("node"))
    return { icon: siNodedotjs, color: "#5FA04E", docsUrl: "https://nodejs.org/docs/latest/api/" }
  if (n.includes("zod")) return { icon: siZod, color: "#408AFF", docsUrl: "https://zod.dev/" }
  if (n.includes("vitest"))
    return { icon: siVitest, color: "#729B1B", docsUrl: "https://vitest.dev/guide/" }
  if (n.includes("supabase"))
    return { icon: siSupabase, color: "#3ECF8E", docsUrl: "https://supabase.com/docs" }
  if (n.includes("postgres") || n.includes("sql"))
    return { icon: siPostgresql, color: "#4169E1", docsUrl: "https://www.postgresql.org/docs/" }
  if (n.includes("prisma"))
    return { icon: siPrisma, color: "#FFFFFF", docsUrl: "https://www.prisma.io/docs" }
  if (n.includes("drizzle"))
    return { icon: siDrizzle, color: "#C5F74F", docsUrl: "https://orm.drizzle.team/docs/overview" }
  if (n.includes("sanity"))
    return { icon: siSanity, color: "#F03E2F", docsUrl: "https://www.sanity.io/docs" }
  if (n.includes("cloudflare pages"))
    return {
      icon: siCloudflarepages,
      color: "#F38020",
      docsUrl: "https://developers.cloudflare.com/pages/",
    }
  if (n.includes("d1"))
    return {
      icon: siCloudflareworkers,
      color: "#F38020",
      docsUrl: "https://developers.cloudflare.com/d1/",
    }
  if (n.includes("r2"))
    return {
      icon: siCloudflareworkers,
      color: "#F38020",
      docsUrl: "https://developers.cloudflare.com/r2/",
    }
  if (n.includes("cloudflare"))
    return {
      icon: siCloudflare,
      color: "#F38020",
      docsUrl: "https://developers.cloudflare.com/",
    }
  if (n.includes("vercel"))
    return { icon: siVercel, color: "#FFFFFF", docsUrl: "https://vercel.com/docs" }
  if (n.includes("docker"))
    return { icon: siDocker, color: "#2496ED", docsUrl: "https://docs.docker.com/" }
  if (n.includes("github"))
    return { icon: siGithub, color: "#FFFFFF", docsUrl: "https://docs.github.com/" }
  if (n.includes("git"))
    return { icon: siGit, color: "#F05032", docsUrl: "https://git-scm.com/doc" }
  if (n.includes("gemini"))
    return {
      custom: "gemini",
      color: "#4285F4",
      docsUrl: "https://ai.google.dev/gemini-api/docs",
    }
  if (n.includes("python"))
    return { icon: siPython, color: "#3776AB", docsUrl: "https://docs.python.org/3/" }
  if (n.includes("godot") || n.includes("gdscript"))
    return {
      icon: siGodotengine,
      color: "#478CBF",
      docsUrl: "https://docs.godotengine.org/en/stable/",
    }
  if (n.includes("computer vision"))
    return { icon: siOpencv, color: "#5C3EE8", docsUrl: "https://docs.opencv.org/" }
  if (n.includes("core web vitals"))
    return { icon: siLighthouse, color: "#F44B21", docsUrl: "https://web.dev/articles/vitals" }
  if (n.includes("seo"))
    return {
      icon: siGooglesearchconsole,
      color: "#458CF5",
      docsUrl: "https://developers.google.com/search/docs",
    }
  if (n.includes("vs code"))
    return { custom: "vscode", color: "#007ACC", docsUrl: "https://code.visualstudio.com/docs" }
  if (n.includes("rbac") || n.includes("rls"))
    return {
      custom: "rbac",
      color: "#3ADE42",
      docsUrl: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
    }
  if (n.includes("rest"))
    return {
      custom: "rest",
      color: "#38BDF8",
      docsUrl: "https://developer.mozilla.org/en-US/docs/Glossary/REST",
    }
  if (n.includes("udp"))
    return {
      custom: "udp",
      color: "#22D3EE",
      docsUrl: "https://developer.mozilla.org/en-US/docs/Glossary/UDP",
    }
  if (n.includes("prompt"))
    return {
      custom: "prompt",
      color: "#C084FC",
      docsUrl: "https://ai.google.dev/gemini-api/docs/prompting-strategies",
    }
  if (n.includes("structured"))
    return {
      custom: "structured",
      color: "#FBBF24",
      docsUrl: "https://ai.google.dev/gemini-api/docs/structured-output",
    }
  if (n.includes("webp"))
    return {
      custom: "webp",
      color: "#34D399",
      docsUrl: "https://developers.google.com/speed/webp/docs/using",
    }

  return {
    custom: "structured",
    color: "#FFFFFF",
    docsUrl: `https://www.google.com/search?q=${encodeURIComponent(`${rawName} documentation`)}`,
  }
}

function CustomGlyph({
  kind,
  color,
  sizeClass,
}: {
  kind: NonNullable<TechLogoMeta["custom"]>
  color: string
  sizeClass: string
}) {
  if (kind === "gemini") {
    return (
      <img
        src="/images/orgs/gemini-official.svg"
        alt=""
        aria-hidden="true"
        draggable={false}
        className={`${sizeClass} object-contain drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]`}
      />
    )
  }
  if (kind === "vscode") {
    return (
      <svg viewBox="0 0 24 24" fill={color} className={sizeClass} aria-hidden="true">
        <path d="M23.15 2.587L18.21.21a1.494 1.494 0 0 0-1.705.29l-9.46 8.63-4.12-3.128a.999.999 0 0 0-1.276.057L.327 7.261A1 1 0 0 0 .326 8.74L3.899 12 .326 15.26a1 1 0 0 0 .001 1.479L1.65 17.94a.999.999 0 0 0 1.276.057l4.12-3.128 9.46 8.63a1.492 1.492 0 0 0 1.704.29l4.942-2.377A1.5 1.5 0 0 0 24 20.06V3.939a1.5 1.5 0 0 0-.85-1.352zm-5.146 14.861L10.826 12l7.178-5.448v10.896z" />
      </svg>
    )
  }
  if (kind === "rbac") return <ShieldCheck className={sizeClass} style={{ color }} />
  if (kind === "rest") return <Webhook className={sizeClass} style={{ color }} />
  if (kind === "udp") return <Radio className={sizeClass} style={{ color }} />
  if (kind === "prompt") return <Wand2 className={sizeClass} style={{ color }} />
  if (kind === "webp") return <ImageIcon className={sizeClass} style={{ color }} />
  return <Braces className={sizeClass} style={{ color }} />
}

export interface TechLogoBadgeProps {
  name: string
  size?: "xs" | "sm" | "md" | "lg"
  onClick?: () => void
  showTooltip?: boolean
}

export function TechLogoBadge({
  name,
  size = "md",
  onClick,
  showTooltip = true,
}: TechLogoBadgeProps) {
  const meta = resolveTechMeta(name)

  const glyphSize =
    size === "xs"
      ? "h-4 w-4"
      : size === "sm"
        ? "h-[21px] w-[21px]"
        : size === "lg"
          ? "h-6 w-6"
          : "h-[22px] w-[22px]"

  const glyph = meta.icon ? (
    <svg
      viewBox="0 0 24 24"
      fill={meta.color}
      className={`${glyphSize} drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)] transition-transform duration-200 group-hover/tech:scale-115`}
      aria-hidden="true"
    >
      <path d={meta.icon.path} />
    </svg>
  ) : (
    <span className="transition-transform duration-200 group-hover/tech:scale-115">
      <CustomGlyph kind={meta.custom!} color={meta.color} sizeClass={glyphSize} />
    </span>
  )

  const baseClass =
    "group/tech relative inline-flex shrink-0 items-center justify-center p-0.5 transition-opacity duration-200 hover:opacity-100"

  const tooltip = showTooltip ? (
    <span className="pointer-events-none absolute -top-8 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-[#1a1a1a] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-xl transition-all duration-150 group-hover/tech:-top-9 group-hover/tech:opacity-100">
      {name}
    </span>
  ) : null

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={name}
        title={name}
        className={`${baseClass} cursor-pointer`}
      >
        {glyph}
        {tooltip}
      </button>
    )
  }

  return (
    <a
      href={meta.docsUrl}
      target="_blank"
      rel="noopener noreferrer"
      draggable={false}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      aria-label={`${name} documentation`}
      title={`${name} — Official Docs`}
      className={`${baseClass} cursor-pointer`}
    >
      {glyph}
      {tooltip}
    </a>
  )
}
