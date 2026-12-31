"use client"

import * as React from "react"
import {
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Code2,
  Copy,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react"

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.13 0 1.54-.01 2.78-.01 3.16 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  )
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M4.98 3.5a2.48 2.48 0 1 1 0 4.96 2.48 2.48 0 0 1 0-4.96ZM3 9h3.96v12H3V9Zm7.24 0h3.8v1.64h.05c.53-1 1.82-2.05 3.75-2.05 4.01 0 4.75 2.64 4.75 6.07V21h-3.96v-5.62c0-1.34-.02-3.06-1.87-3.06-1.87 0-2.16 1.46-2.16 2.97V21h-3.96V9Z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}
import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
  SKILL_GROUPS,
  type ProjectItem,
} from "@/data/portfolio"

const TICKER_ITEMS = [
  "NEXT.JS 15",
  "TYPESCRIPT",
  "GOOGLE GEMINI AI",
  "POSTGRESQL RLS & RBAC",
  "CLOUDFLARE PAGES · D1 · R2",
  "SANITY CMS",
  "DRIZZLE & PRISMA ORM",
  "GODOT + PYTHON CV",
  "IPB UNIVERSITY · ILMU KOMPUTER",
]

type FilterKey = "all" | "web" | "ai-cloud" | "cv-game"

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "all", label: "All Works (04)" },
  { key: "web", label: "Full-Stack & CMS" },
  { key: "ai-cloud", label: "AI & Serverless" },
  { key: "cv-game", label: "Computer Vision" },
]

function matchesFilter(project: ProjectItem, filter: FilterKey) {
  if (filter === "all") return true
  if (filter === "web") return project.id === "project-setia-tani" || project.id === "project-ipb-preloved"
  if (filter === "ai-cloud") return project.id === "project-porsi" || project.id === "project-ipb-preloved"
  return project.id === "project-snapmaster"
}

export function PortfolioSections() {
  const [activeFilter, setActiveFilter] = React.useState<FilterKey>("all")
  const [copied, setCopied] = React.useState(false)

  const filteredProjects = React.useMemo(
    () => PROJECTS.filter((p) => matchesFilter(p, activeFilter)),
    [activeFilter],
  )

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${PROFILE.email}`
    }
  }

  return (
    <div className="relative z-10 w-full bg-[#f7f3ee] text-[#111111]">
      {/* Kinetic Marquee Transition Band */}
      <div className="overflow-hidden border-y border-[#111111] bg-[#111111] py-4 text-[#f7f3ee]">
        <div className="animate-portfolio-marquee items-center gap-8 text-xs font-bold tracking-[0.18em] uppercase sm:text-sm">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-8 whitespace-nowrap">
              <span>{item}</span>
              <span className="h-2 w-2 rounded-full bg-[#f2140c]" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 1: SELECTED PROJECTS */}
      <section id="projects" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <div className="flex flex-col gap-8 border-b border-[#111111]/15 pb-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] text-[#f2140c] uppercase">
              <span className="inline-block h-2 w-2 rounded-full bg-[#f2140c]" />
              01 // Proyek Teknis Pilihan
            </p>
            <h2 className="font-display text-5xl leading-[0.95] uppercase sm:text-7xl md:text-8xl">
              Selected Works
            </h2>
          </div>

          <div className="flex flex-col gap-4 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed font-medium text-[#4a4640] sm:text-base lg:text-right">
              Aplikasi web siap produksi, integrasi LLM, arsitektur serverless, dan sistem interaktif real-time yang dibangun dengan standar keamanan tinggi.
            </p>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => {
                const active = activeFilter === f.key
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setActiveFilter(f.key)}
                    className={
                      "cursor-pointer rounded-full border px-4 py-2 text-xs font-bold tracking-wider uppercase transition-all " +
                      (active
                        ? "border-[#111111] bg-[#111111] text-[#f7f3ee]"
                        : "border-[#111111]/20 bg-transparent text-[#111111] hover:border-[#f2140c] hover:text-[#f2140c]")
                    }
                  >
                    {f.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-16 md:gap-24">
          {filteredProjects.map((project, idx) => {
            const reverse = idx % 2 === 1
            return (
              <article
                id={project.id}
                key={project.id}
                className="group grid scroll-mt-24 grid-cols-1 items-center gap-8 border-b border-[#111111]/12 pb-16 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-12"
              >
                {/* Visual Preview */}
                <div className={`lg:col-span-7 ${reverse ? "lg:order-2" : ""}`}>
                  <div className="relative overflow-hidden rounded-2xl border border-[#111111]/15 bg-[#141414] shadow-[0_20px_50px_-24px_rgba(17,17,17,0.35)]">
                    <div className="aspect-[3/2] w-full overflow-hidden">
                      <img
                        src={project.image}
                        alt={`${project.title} — ${project.subtitle}`}
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    </div>
                    <div className="flex items-center justify-between border-t border-white/10 bg-[#141414] px-5 py-3 text-[11px] font-bold tracking-[0.14em] text-[#f7f3ee]/80 uppercase">
                      <span>
                        {project.index} / {project.category}
                      </span>
                      <span className="text-[#f2140c]">
                        {project.liveUrl ? "LIVE PRODUCTION" : "OPEN SOURCE"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Editorial Details */}
                <div className={`flex flex-col gap-5 lg:col-span-5 ${reverse ? "lg:order-1" : ""}`}>
                  <div className="flex items-center gap-3 font-mono text-xs font-bold tracking-[0.15em] text-[#5a554d] uppercase">
                    <span className="rounded bg-[#f2140c] px-2 py-0.5 text-[#f7f3ee]">
                      {project.index}
                    </span>
                    <span>{project.category}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-4xl leading-none uppercase sm:text-5xl">
                      {project.title}
                    </h3>
                    <p className="mt-2 text-base font-semibold text-[#111111]/80 sm:text-lg">
                      {project.subtitle}
                    </p>
                  </div>

                  <ul className="space-y-3 text-sm leading-relaxed text-[#3f3b36] sm:text-[15px]">
                    {project.highlights.map((point, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f2140c]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md border border-[#111111]/15 bg-[#efe9df] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#111111]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#f2140c] px-5 py-2.5 text-xs font-bold tracking-[0.1em] text-[#f7f3ee] uppercase transition-transform hover:-translate-y-0.5 hover:bg-[#d4110a]"
                      >
                        Live Demo
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#111111] bg-transparent px-5 py-2.5 text-xs font-bold tracking-[0.1em] text-[#111111] uppercase transition-all hover:-translate-y-0.5 hover:bg-[#111111] hover:text-[#f7f3ee]"
                    >
                      <GithubIcon className="h-4 w-4" />
                      Source Code
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* SECTION 2: ABOUT, EDUCATION & TECHNICAL STACK (DARK EDITORIAL CONTRAST) */}
      <section id="skills" className="bg-[#111111] py-20 text-[#f7f3ee] md:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 border-b border-white/15 pb-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="mb-3 flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] text-[#f2140c] uppercase">
                <span className="inline-block h-2 w-2 rounded-full bg-[#f2140c]" />
                02 // Profil &amp; Keahlian Teknis
              </p>
              <h2 className="font-display text-5xl leading-[0.95] uppercase sm:text-7xl">
                Full-Stack Craft,
                <br />
                <span className="text-[#f2140c]">AI &amp; Security First.</span>
              </h2>
              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#f7f3ee]/80 sm:text-lg">
                {PROFILE.summary}
              </p>
            </div>

            {/* Education & Impact Card */}
            <div className="flex flex-col justify-between gap-6 rounded-2xl border border-white/15 bg-[#191919] p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-mono text-xs font-bold tracking-[0.15em] text-[#f2140c] uppercase">
                    <GraduationCap className="h-4 w-4" />
                    Pendidikan
                  </span>
                  <span className="font-mono text-xs text-[#f7f3ee]/60">
                    {PROFILE.education.period}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-3xl tracking-wide uppercase">
                  {PROFILE.education.institution}
                </h3>
                <p className="mt-1 text-base font-semibold text-[#f7f3ee]/90">
                  {PROFILE.education.degree}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-[#f7f3ee]/60">
                  <MapPin className="h-3.5 w-3.5 text-[#f2140c]" />
                  {PROFILE.education.location}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6">
                <div>
                  <p className="font-display text-4xl text-[#f7f3ee]">04</p>
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#f7f3ee]/60 uppercase">
                    Featured Projects
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl text-[#f2140c]">222+</p>
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#f7f3ee]/60 uppercase">
                    Dicoding Cert Hours
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl text-[#f7f3ee]">1,000+</p>
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#f7f3ee]/60 uppercase">
                    Students Reached
                  </p>
                </div>
                <div>
                  <p className="font-display text-4xl text-[#f7f3ee]">AAA / RLS</p>
                  <p className="mt-1 text-xs font-semibold tracking-wider text-[#f7f3ee]/60 uppercase">
                    Security Standards
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Pillar Tech Matrix */}
          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.number}
                className="group rounded-2xl border border-white/12 bg-[#161616] p-6 transition-colors hover:border-[#f2140c]/60 sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="font-mono text-xs font-bold tracking-[0.16em] text-[#f2140c]">
                      STACK {group.number}
                    </span>
                    <h3 className="mt-2 font-display text-3xl uppercase">{group.title}</h3>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/5 text-[#f2140c]">
                    {group.number === "01" && <Code2 className="h-5 w-5" />}
                    {group.number === "02" && <ShieldCheck className="h-5 w-5" />}
                    {group.number === "03" && <Sparkles className="h-5 w-5" />}
                    {group.number === "04" && <Award className="h-5 w-5" />}
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#f7f3ee]/65">
                  {group.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#f7f3ee]/90 transition-colors group-hover:border-white/25"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: EXPERIENCE & CERTIFICATIONS */}
      <section id="experience" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-12">
          {/* Leadership & Organizations */}
          <div className="lg:col-span-7">
            <p className="mb-3 flex items-center gap-2 font-mono text-xs font-bold tracking-[0.18em] text-[#f2140c] uppercase">
              <span className="inline-block h-2 w-2 rounded-full bg-[#f2140c]" />
              03 // Organisasi &amp; Kepanitiaan
            </p>
            <h2 className="font-display text-5xl leading-[0.95] uppercase sm:text-6xl">
              Leadership &amp;
              <br />
              Community
            </h2>

            <div className="mt-10 divide-y divide-[#111111]/15 border-y border-[#111111]/15">
              {EXPERIENCES.map((exp, idx) => (
                <div key={idx} className="py-6 transition-colors hover:bg-[#efe9df]/60 sm:px-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold tracking-wider text-[#f2140c] uppercase">
                      {exp.period}
                    </span>
                    <span className="rounded-full border border-[#111111]/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#111111]/75 uppercase">
                      {exp.tag}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold tracking-tight text-[#111111] sm:text-2xl">
                    {exp.role}
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-[#5a554d]">
                    {exp.organization}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#3a3631]">
                    {exp.impact}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications */}
          <div className="lg:col-span-5">
            <div className="sticky top-8 rounded-2xl border border-[#111111]/15 bg-[#ffffff] p-6 shadow-[0_20px_50px_-30px_rgba(17,17,17,0.2)] sm:p-8">
              <p className="font-mono text-xs font-bold tracking-[0.16em] text-[#f2140c] uppercase">
                04 // Sertifikasi Terverifikasi
              </p>
              <h3 className="mt-2 font-display text-4xl leading-none uppercase">
                Coding Camp DBS 2026
              </h3>
              <p className="mt-2 text-sm font-medium text-[#5a554d]">
                Program intensif Coding Camp powered by DBS Foundation 2026 — Dicoding Indonesia.
              </p>

              <div className="mt-6 space-y-3">
                {CERTIFICATIONS.map((cert, i) => (
                  <div
                    key={cert.title}
                    className="rounded-xl border border-[#111111]/10 bg-[#f7f3ee]/70 p-4 transition-colors hover:border-[#f2140c]/40"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
                      <span className="text-[#f2140c]">0{i + 1} // {cert.hours}</span>
                      <span className="text-[#5a554d]">{cert.date}</span>
                    </div>
                    <p className="mt-1.5 text-sm font-bold leading-snug text-[#111111]">
                      {cert.title}
                    </p>
                    <p className="mt-1 text-xs text-[#5a554d]">{cert.issuer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: BOLD VERMILION CONTACT & FOOTER */}
      <footer id="contact" className="bg-[#f2140c] text-[#f7f3ee]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 md:py-28">
          <div className="flex flex-col gap-10 border-b border-[#f7f3ee]/25 pb-14 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 font-mono text-xs font-bold tracking-[0.2em] text-[#f7f3ee]/85 uppercase">
                Open for Internships, Freelance &amp; Tech Collaborations
              </p>
              <h2 className="font-display text-6xl leading-[0.9] uppercase sm:text-8xl md:text-9xl">
                Let&apos;s Build
                <br />
                Something Bold.
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={handleCopyEmail}
                className="inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#111111] px-6 py-4 text-xs font-bold tracking-[0.12em] text-[#f7f3ee] uppercase transition-transform hover:-translate-y-0.5 hover:bg-[#1f1f1f]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#4ade80]" />
                    Email Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    {PROFILE.email}
                  </>
                )}
              </button>
              <a
                href={PROFILE.phoneHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 rounded-full border-2 border-[#f7f3ee] px-6 py-3.5 text-xs font-bold tracking-[0.12em] text-[#f7f3ee] uppercase transition-all hover:-translate-y-0.5 hover:bg-[#f7f3ee] hover:text-[#f2140c]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {PROFILE.phone}
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-bold tracking-[0.12em] uppercase">
              <a
                href={`mailto:${PROFILE.email}`}
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
              >
                <Mail className="h-4 w-4" />
                Email
              </a>
              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
              >
                <GithubIcon className="h-4 w-4" />
                GitHub
              </a>
              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
              >
                <LinkedinIcon className="h-4 w-4" />
                LinkedIn
              </a>
              <a
                href={PROFILE.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-75"
              >
                <InstagramIcon className="h-4 w-4" />
                Instagram
              </a>
            </div>

            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <p className="text-xs font-semibold tracking-wider text-[#f7f3ee]/85 uppercase">
                © 2026 {PROFILE.fullName} · {PROFILE.location}
              </p>
              <a
                href="#home"
                aria-label="Back to top"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#f7f3ee]/40 transition-colors hover:bg-[#f7f3ee] hover:text-[#f2140c]"
              >
                <ArrowUp className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
