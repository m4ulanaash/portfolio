"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import {
  ArrowUpRight,
  Download,
  GraduationCap,
  Mail,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react"
import {
  SKILL_GROUPS,
  type ExperienceItem,
  type ProjectItem,
} from "@/data/portfolio"
import { getDefaultCmsData } from "@/lib/cms/defaults"
import type { PortfolioCmsData } from "@/lib/cms/types"
import { DigitalPass3D } from "./digital-pass-3d"
import { HoneycombSocials } from "./honeycomb-socials"
import { IntroPreloader } from "./intro-preloader"
import { LocationClockCard } from "./location-clock-card"
import { SpotifyVinylCard } from "./spotify-vinyl-card"
import { TechLogoBadge } from "./tech-logo"

const ProjectNametagCarousel = dynamic(
  () => import("./project-nametag-carousel").then((m) => m.ProjectNametagCarousel),
  {
    ssr: false,
    loading: () => (
      <section className="mx-auto mt-3 min-h-[640px] w-full max-w-[1800px] rounded-[24px] border border-white/[0.06] bg-[#0b0b0c] sm:mt-4" />
    ),
  },
)

const CodingCampFloppySection = dynamic(
  () => import("./coding-camp-floppy-section").then((m) => m.CodingCampFloppySection),
  {
    ssr: false,
    loading: () => (
      <section className="mx-auto mt-3 min-h-[540px] w-full max-w-[1800px] rounded-[24px] border border-white/[0.06] bg-[#0b0b0c] sm:mt-4" />
    ),
  },
)

const HERO_TECH_LOGOS = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Google Gemini AI",
  "Supabase",
  "PostgreSQL",
  "Cloudflare",
  "Prisma",
  "Sanity CMS",
  "Docker",
  "Python",
]

type CvTab = "overview" | "projects" | "experience" | "certifications"

function ModalShell({
  open,
  onClose,
  maxWidthClass = "max-w-[502px]",
  children,
}: {
  open: boolean
  onClose: () => void
  maxWidthClass?: string
  children: React.ReactNode
}) {
  React.useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-[42px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative max-h-[90vh] w-full ${maxWidthClass} overflow-hidden rounded-t-[24px] border border-white/12 bg-[#101010] shadow-[0_30px_90px_rgba(0,0,0,0.85)] sm:rounded-[24px]`}
      >
        {/* Top subtle white sheen matching Axi Moris modal */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 right-0 left-0 h-24 opacity-20 blur-[50px]"
          style={{
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, #ffffff 100%)",
          }}
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white/75 transition-colors hover:bg-white/20 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  )
}

export function AxiBentoPortfolio({ initialCms }: { initialCms?: PortfolioCmsData }) {
  const cms = React.useMemo(() => initialCms ?? getDefaultCmsData(), [initialCms])
  const profile = cms.profile
  const projects = cms.projects
  const experiences = cms.experiences
  const certifications = cms.certifications
  const heroTechLogos = profile.heroTechLogos.length > 0 ? profile.heroTechLogos : HERO_TECH_LOGOS

  const [contactOpen, setContactOpen] = React.useState(false)
  const [cvOpen, setCvOpen] = React.useState(false)
  const [cvTab, setCvTab] = React.useState<CvTab>("overview")
  const [selectedProject, setSelectedProject] = React.useState<ProjectItem | null>(null)
  const [selectedExperience, setSelectedExperience] = React.useState<ExperienceItem | null>(null)

  // Contact form state
  const [senderEmail, setSenderEmail] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [contactStatus, setContactStatus] = React.useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  )
  const [contactFeedback, setContactFeedback] = React.useState("")

  const openCvWithTab = (tab: CvTab) => {
    setCvTab(tab)
    setCvOpen(true)
  }

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (contactStatus === "sending") return
    setContactStatus("sending")
    setContactFeedback("")

    const email = senderEmail.trim()
    const bodyText = message.trim()
    const accessKey =
      process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "9e8af580-3842-49c4-a797-19098369e175"

    const openGmailPrefilled = () => {
      const subject = `Portfolio Inquiry from ${email}`
      const body = `${bodyText}\n\n— Sent from ${email}`
      const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      window.open(gmailUrl, "_blank", "noopener,noreferrer")
    }

    try {
      // Submit directly from browser to Web3Forms (required by Web3Forms Free Tier to pass Cloudflare)
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `Portfolio Inquiry from ${email}`,
          from_name: email,
          email,
          replyto: email,
          message: bodyText,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean
        message?: string
      }

      if (res.ok && data.success) {
        setContactStatus("sent")
        setContactFeedback("Pesan berhasil terkirim langsung ke inbox Maulana!")
        setSenderEmail("")
        setMessage("")
        window.setTimeout(() => {
          setContactStatus("idle")
          setContactFeedback("")
        }, 4500)
      } else {
        openGmailPrefilled()
        setContactStatus("sent")
        setContactFeedback("Gmail terbuka dengan pesan yang udah terisi otomatis!")
        window.setTimeout(() => {
          setContactStatus("idle")
          setContactFeedback("")
        }, 4000)
      }
    } catch {
      openGmailPrefilled()
      setContactStatus("sent")
      setContactFeedback("Gmail terbuka dengan pesan yang udah terisi otomatis!")
    }
  }

  return (
    <main className="min-h-screen w-full bg-black p-2.5 text-white sm:p-4 lg:p-5">
      <IntroPreloader />
      <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-3 sm:gap-4 lg:h-[calc(100vh-40px)] lg:min-h-[720px] lg:flex-row">
        {/* ================= LEFT COLUMN: HERO BIO + BOGOR CLOCK + CTA ================= */}
        <section className="flex w-full shrink-0 flex-col gap-3 sm:gap-4 lg:w-[344px] xl:w-[366px]">
          {/* Card 1: Hero & Bio (1:1 Axi Moris proportions: headline top, clean dark breath, bio + logos bottom) */}
          <div className="relative flex min-h-[420px] flex-1 flex-col justify-between overflow-hidden rounded-[24px] border border-white/[0.06] bg-[#101010] p-6 lg:min-h-0">
            {/* Ambient green-to-blue edge glow (Axi Moris signature) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-16 h-[220px] w-[140%] opacity-65 blur-[82px]"
              style={{
                background: "linear-gradient(90deg, #3ade42 0%, #053c73 100%)",
              }}
            />

            {/* Top Identity Headline */}
            <div className="relative z-10 pt-1">
              <p className="mb-2.5 text-[18px] leading-none font-semibold tracking-[-0.045em] text-white/55">
                @{profile.handle}
              </p>
              <h1 className="text-[54px] leading-[0.86] font-bold tracking-[-0.065em] text-white sm:text-[60px] xl:text-[66px]">
                Hello!
                <br />
                I&apos;m Maulana
              </h1>
            </div>

            {/* Bottom Bio + Balanced 6x2 Tech Logo Grid */}
            <div className="relative z-10 mt-6 flex flex-col gap-4">
              <p className="text-[14px] leading-[1.44] text-white/62 xl:text-[15px]">
                <span className="font-semibold text-white">{profile.role}</span> {profile.heroBio}
              </p>

              {/* Tech Stack Logos (clean 6x2 pure brand icons linking to official docs) */}
              <div className="grid max-w-[236px] grid-cols-6 place-items-start gap-y-3 gap-x-2 pt-1">
                {heroTechLogos.map((tech) => (
                  <TechLogoBadge key={tech} name={tech} size="sm" />
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Location & Live Clock */}
          <LocationClockCard />

          {/* Card 3: Contact + CV Primary Action Bar */}
          <div className="flex h-[86px] w-full shrink-0 items-center gap-3 rounded-[24px] border border-white/[0.06] bg-[#101010] px-5">
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="h-[50px] flex-1 cursor-pointer rounded-[30px] bg-white text-[15.5px] font-bold tracking-[-0.01em] text-black transition-all hover:bg-white/90 active:scale-[0.99]"
            >
              Contact me
            </button>
            <a
              href="/CV_Maulana_Syarif_Hidayatullah.pdf"
              download="CV_Maulana_Syarif_Hidayatullah.pdf"
              className="flex h-[50px] w-[88px] shrink-0 cursor-pointer items-center justify-center rounded-[30px] bg-white/10 text-[15.5px] font-bold tracking-[-0.01em] text-white transition-colors hover:bg-white/18 active:scale-[0.99]"
            >
              CV
            </a>
          </div>
        </section>

        {/* ================= CENTER COLUMN: INTERACTIVE 3D DIGITAL PASS ================= */}
        <section className="flex min-w-0 flex-1">
          <DigitalPass3D onOpenProfile={() => openCvWithTab("overview")} profile={profile} />
        </section>

        {/* ================= RIGHT COLUMN: 1:1 HONEYCOMB SOCIALS + 1:1 SPOTIFY VINYL ================= */}
        <section className="flex min-h-0 w-full shrink-0 flex-col gap-3 sm:gap-4 lg:w-[344px] xl:w-[366px]">
          {/* Card 1 (1:1): 7-Cell Hexagonal Honeycomb Grid */}
          <HoneycombSocials
            onOpenContact={() => setContactOpen(true)}
            onOpenCV={() => openCvWithTab("overview")}
            profile={profile}
          />

          {/* Card 2 (1:1): Spotify Spinning Vinyl Record Player */}
          <SpotifyVinylCard />
        </section>
      </div>

      {/* ================= BELOW HERO: 3D HANGING EXPERIENCE & PROJECT NAMETAG RACK ================= */}
      <ProjectNametagCarousel
        projects={projects}
        experiences={experiences}
        onSelectProject={(project) => setSelectedProject(project)}
        onSelectExperience={(experience) => setSelectedExperience(experience)}
      />

      {/* ================= BELOW PROJECTS: 3.5" 2HD FLOPPY STACK — CODING CAMP BY DBS FOUNDATION ================= */}
      <CodingCampFloppySection certifications={certifications} />

      {/* ================= MODAL 1: "SAY HI!" CONTACT MODAL (EXACT AXI MORIS STYLE) ================= */}
      <ModalShell open={contactOpen} onClose={() => setContactOpen(false)} maxWidthClass="max-w-[502px]">
        <div className="p-8 sm:p-11">
          <div className="text-center">
            <h2 className="text-[48px] leading-[0.95] font-bold tracking-[-0.055em] text-white sm:text-[56px]">
              Say hi!
            </h2>
            <p className="mt-3 text-[14.5px] text-white/60">
              Approximate response time: 1-2 days.
            </p>
          </div>

          <form onSubmit={handleContactSubmit} className="mt-7 space-y-3.5">
            <input
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              placeholder="Email"
              required
              className="h-[52px] w-full rounded-[16px] border border-white/[0.06] bg-[#1a1a1a] px-4 text-[15px] text-white placeholder:text-white/40 focus:border-white/25 focus:outline-none"
            />
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can I help you?"
              rows={4}
              required
              className="w-full resize-none rounded-[16px] border border-white/[0.06] bg-[#1a1a1a] p-4 text-[15px] text-white placeholder:text-white/40 focus:border-white/25 focus:outline-none"
            />
            <button
              type="submit"
              disabled={contactStatus === "sending"}
              className="h-[54px] w-full cursor-pointer rounded-[16px] bg-white text-[16px] font-bold text-black transition-colors hover:bg-white/90 disabled:cursor-wait disabled:opacity-65"
            >
              {contactStatus === "sending"
                ? "Sending..."
                : contactStatus === "sent"
                  ? "Sent!"
                  : "Send"}
            </button>
            {contactFeedback && (
              <p
                className={
                  "text-center text-[12.5px] font-medium " +
                  (contactStatus === "error" ? "text-rose-400" : "text-[#3ade42]")
                }
              >
                {contactFeedback}
              </p>
            )}
          </form>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 border-t border-white/10 pt-5">
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}&su=${encodeURIComponent("Portfolio Inquiry")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-[12.5px] font-medium text-white/85 transition-colors hover:bg-white/10"
            >
              <Mail className="h-3.5 w-3.5 text-white" />
              Gmail
            </a>
            <a
              href={profile.phoneHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-[12.5px] font-medium text-white/85 transition-colors hover:bg-white/10"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#3ade42]" />
              WhatsApp
            </a>
          </div>
        </div>
      </ModalShell>

      {/* ================= MODAL 2: PROJECT DETAIL MODAL (FITTED SINGLE-VIEWPORT EDITORIAL LAYOUT) ================= */}
      <ModalShell
        open={!!selectedProject}
        onClose={() => setSelectedProject(null)}
        maxWidthClass="max-w-[880px]"
      >
        {selectedProject && (
          <div className="bento-scroll max-h-[86vh] overflow-y-auto p-6 sm:p-7">
            {/* Clean Header (no app icon box) */}
            <div className="pr-10">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#3ade42]/90 uppercase">
                {selectedProject.category}
              </p>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2 className="text-[28px] leading-tight font-bold tracking-[-0.04em] text-white sm:text-[32px]">
                  {selectedProject.title}
                </h2>
                <span className="text-[14px] text-white/55">{selectedProject.subtitle}</span>
              </div>
            </div>

            {/* Balanced 2-Column Content Grid so preview + details + CTAs fit comfortably in one screen */}
            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-start">
              {/* Left: Crisp Live Screenshot Preview */}
              <div className="md:col-span-6">
                <div className="overflow-hidden rounded-[16px] border border-white/12 bg-black shadow-[0_18px_40px_rgba(0,0,0,0.65)]">
                  <img
                    src={selectedProject.image}
                    alt={selectedProject.title}
                    className="aspect-[16/10] w-full object-cover object-top"
                  />
                </div>

                {/* Tech Stack Official Logos */}
                <div className="mt-4 flex flex-wrap items-center gap-3.5">
                  {selectedProject.stack.map((tech) => (
                    <TechLogoBadge key={tech} name={tech} size="md" />
                  ))}
                </div>
              </div>

              {/* Right: Highlights + Primary Links */}
              <div className="flex h-full flex-col justify-between gap-5 md:col-span-6">
                <div className="space-y-2.5">
                  {selectedProject.highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.52] text-white/78"
                    >
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#3ade42]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  {selectedProject.liveUrl && (
                    <a
                      href={selectedProject.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 text-[14px] font-bold text-black transition-colors hover:bg-white/90"
                    >
                      Visit live site
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  )}
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-white/14 bg-white/[0.08] px-5 text-[14px] font-bold text-white transition-colors hover:bg-white/16"
                  >
                    GitHub
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </ModalShell>

      {/* ================= MODAL 2B: EXPERIENCE DETAIL MODAL ================= */}
      <ModalShell
        open={!!selectedExperience}
        onClose={() => setSelectedExperience(null)}
        maxWidthClass="max-w-[780px]"
      >
        {selectedExperience && (
          <div className="bento-scroll max-h-[86vh] overflow-y-auto p-6 sm:p-7">
            <div className="pr-10">
              <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#3ade42]/90 uppercase">
                {selectedExperience.tag} · {selectedExperience.period}
              </p>
              <h2 className="mt-1 text-[28px] leading-tight font-bold tracking-[-0.04em] text-white sm:text-[32px]">
                {selectedExperience.shortTitle}
              </h2>
              <p className="mt-0.5 text-[14px] text-white/55">{selectedExperience.organization}</p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              <div className="md:col-span-5">
                <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[16px] border border-white/15 bg-white p-6 shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
                  <img
                    src={selectedExperience.logo}
                    alt={selectedExperience.shortTitle}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-5 md:col-span-7">
                <div>
                  <p className="font-mono text-[11px] font-semibold tracking-wider text-white/45 uppercase">
                    Role
                  </p>
                  <p className="mt-1 text-[19px] font-bold tracking-[-0.02em] text-white">
                    {selectedExperience.role}
                  </p>
                  <p className="mt-3 text-[14px] leading-[1.6] text-white/78">
                    {selectedExperience.impact}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedExperience(null)
                      openCvWithTab("experience")
                    }}
                    className="inline-flex h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-6 text-[14px] font-bold text-black transition-colors hover:bg-white/90"
                  >
                    All experiences in CV
                    <ArrowUpRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </ModalShell>

      {/* ================= MODAL 3: FULL CV / PROFILE SHEET ================= */}
      <ModalShell open={cvOpen} onClose={() => setCvOpen(false)} maxWidthClass="max-w-[760px]">
        <div className="flex max-h-[88vh] flex-col">
          {/* Header & Tabs */}
          <div className="shrink-0 border-b border-white/10 px-6 pt-7 pb-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3 pr-10">
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-[0.16em] text-[#3ade42] uppercase">
                  Curriculum Vitae · 2026
                </p>
                <h2 className="mt-1 text-[28px] leading-tight font-bold tracking-[-0.04em] text-white sm:text-[34px]">
                  {profile.fullName}
                </h2>
              </div>
              <a
                href="/CV_Maulana_Syarif_Hidayatullah.pdf"
                download="CV_Maulana_Syarif_Hidayatullah.pdf"
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-black transition-colors hover:bg-white/90"
              >
                <Download className="h-3.5 w-3.5" />
                Download CV
              </a>
            </div>
            <p className="mt-1 text-[14px] text-white/55">
              {profile.role} · {profile.education.institution}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {(
                [
                  { id: "overview", label: "Overview & Stack" },
                  { id: "projects", label: `Projects (${String(projects.length).padStart(2, "0")})` },
                  { id: "experience", label: `Experience (${String(experiences.length).padStart(2, "0")})` },
                  {
                    id: "certifications",
                    label: `Certifications (${String(certifications.length).padStart(2, "0")})`,
                  },
                ] as { id: CvTab; label: string }[]
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCvTab(t.id)}
                  className={
                    "cursor-pointer rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors " +
                    (cvTab === t.id
                      ? "bg-white text-black"
                      : "bg-white/[0.08] text-white/75 hover:bg-white/15 hover:text-white")
                  }
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="bento-scroll flex-1 overflow-y-auto px-6 py-6 sm:px-8">
            {cvTab === "overview" && (
              <div className="space-y-6">
                <div className="rounded-[18px] border border-white/10 bg-[#161616] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-[13px] font-bold text-white">
                      <GraduationCap className="h-4 w-4 text-[#3ade42]" />
                      {profile.education.institution} — {profile.education.degree}
                    </span>
                  </div>
                  <p className="mt-3 text-[14px] leading-relaxed text-white/70">
                    {profile.summary}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {SKILL_GROUPS.map((group) => (
                    <div
                      key={group.number}
                      className="rounded-[18px] border border-white/10 bg-[#161616] p-5"
                    >
                      <h3 className="text-[16px] font-bold text-white">{group.title}</h3>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-white/50">
                        {group.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-3.5">
                        {group.items.map((skill) => (
                          <TechLogoBadge key={skill} name={skill} size="md" />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {cvTab === "projects" && (
              <div className="space-y-3">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setCvOpen(false)
                      setSelectedProject(project)
                    }}
                    className="group flex w-full cursor-pointer items-center gap-4 rounded-[18px] border border-white/10 bg-[#161616] p-4 text-left transition-colors hover:border-white/25 hover:bg-[#1c1c1c]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[17px] font-bold text-white">{project.title}</p>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                      </div>
                      <p className="mt-0.5 truncate text-[13px] text-white/55">{project.subtitle}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                        {project.stack.map((tech) => (
                          <TechLogoBadge key={tech} name={tech} size="xs" showTooltip={false} />
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {cvTab === "experience" && (
              <div className="space-y-3.5">
                {experiences.map((exp, idx) => (
                  <div
                    key={idx}
                    className="rounded-[18px] border border-white/10 bg-[#161616] p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold text-[#3ade42]">
                        {exp.period}
                      </span>
                      <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-[11px] text-white/65">
                        {exp.tag}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[17px] font-bold text-white">{exp.role}</h3>
                    <p className="text-[13.5px] font-medium text-white/60">{exp.organization}</p>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-white/75">
                      {exp.impact}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {cvTab === "certifications" && (
              <div className="space-y-3">
                <div className="mb-4 flex items-center gap-2 rounded-[16px] border border-[#3ade42]/30 bg-[#3ade42]/10 px-4 py-3 text-[13px] text-white/90">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#3ade42]" />
                  <span>
                    <strong>Coding Camp powered by DBS Foundation 2026</strong> — Dicoding Indonesia
                    (222+ total intensive learning hours)
                  </span>
                </div>
                {certifications.map((cert) => (
                  <a
                    key={cert.title}
                    href={cert.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-4 rounded-[16px] border border-white/10 bg-[#161616] p-4 transition-colors hover:border-white/25 hover:bg-[#1c1c1c]"
                  >
                    <div>
                      <p className="text-[15px] font-bold text-white transition-colors group-hover:text-[#3ade42]">
                        {cert.title}
                      </p>
                      <p className="mt-0.5 text-[12.5px] text-white/50">{cert.issuer}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <div className="text-right font-mono text-[11.5px]">
                        <p className="font-semibold text-[#3ade42]">{cert.hours}</p>
                        <p className="mt-0.5 text-white/45">{cert.date}</p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </ModalShell>
    </main>
  )
}
