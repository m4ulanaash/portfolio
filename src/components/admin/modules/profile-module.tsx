"use client"

import * as React from "react"
import { Plus, X } from "lucide-react"
import type { CmsProfile } from "@/lib/cms/types"
import {
  FieldLabel,
  ModuleActionHeader,
  ModuleCard,
  TextArea,
  TextInput,
} from "../admin-primitives"

const SUGGESTED_TECHS = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "Google Gemini AI",
  "Supabase",
  "PostgreSQL",
  "Cloudflare",
  "Prisma",
  "Drizzle ORM",
  "Sanity CMS",
  "Docker",
  "Python",
  "Node.js",
  "Vercel",
  "Godot",
  "Zod",
  "Vitest",
]

interface ProfileModuleProps {
  value: CmsProfile
  saving: boolean
  onSave: (next: CmsProfile) => Promise<void>
  onReset: () => Promise<void>
}

export function ProfileModule({ value, saving, onSave, onReset }: ProfileModuleProps) {
  const [draft, setDraft] = React.useState<CmsProfile>(value)
  const [customTech, setCustomTech] = React.useState("")

  React.useEffect(() => {
    setDraft(value)
  }, [value])

  const dirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(value),
    [draft, value],
  )

  const updateField = <K extends keyof CmsProfile>(key: K, nextVal: CmsProfile[K]) => {
    setDraft((prev) => ({ ...prev, [key]: nextVal }))
  }

  const toggleTech = (tech: string) => {
    setDraft((prev) => {
      const exists = prev.heroTechLogos.includes(tech)
      return {
        ...prev,
        heroTechLogos: exists
          ? prev.heroTechLogos.filter((t) => t !== tech)
          : [...prev.heroTechLogos, tech],
      }
    })
  }

  const addCustomTech = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = customTech.trim()
    if (!trimmed) return
    if (!draft.heroTechLogos.includes(trimmed)) {
      updateField("heroTechLogos", [...draft.heroTechLogos, trimmed])
    }
    setCustomTech("")
  }

  return (
    <div>
      <ModuleActionHeader
        title="Profile & Bio"
        description="Edit identitas utama, bio hero, ringkasan CV, pendidikan, social links, dan logo Tech Stack."
        dirty={dirty}
        saving={saving}
        onSave={() => void onSave(draft)}
        onReset={() => void onReset()}
      />

      <div className="space-y-5">
        {/* Identity */}
        <ModuleCard>
          <h2 className="mb-4 text-[15px] font-bold text-white">Identity & Headline</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Full Name</FieldLabel>
              <TextInput
                value={draft.fullName}
                onChange={(e) => updateField("fullName", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel hint="Tanpa @">Handle</FieldLabel>
              <TextInput
                value={draft.handle}
                onChange={(e) => updateField("handle", e.target.value.replace(/^@+/, ""))}
              />
            </div>
            <div>
              <FieldLabel>Role / Title</FieldLabel>
              <TextInput
                value={draft.role}
                onChange={(e) => updateField("role", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Location</FieldLabel>
              <TextInput
                value={draft.location}
                onChange={(e) => updateField("location", e.target.value)}
              />
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <FieldLabel hint="Tampil di kartu Hero kiri setelah Role">Hero Bio</FieldLabel>
              <TextArea
                rows={2}
                value={draft.heroBio}
                onChange={(e) => updateField("heroBio", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel hint="Tampil di modal Detail Profile / CV">Full Summary</FieldLabel>
              <TextArea
                rows={4}
                value={draft.summary}
                onChange={(e) => updateField("summary", e.target.value)}
              />
            </div>
          </div>
        </ModuleCard>

        {/* Education */}
        <ModuleCard>
          <h2 className="mb-4 text-[15px] font-bold text-white">Education</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel>Institution</FieldLabel>
              <TextInput
                value={draft.education.institution}
                onChange={(e) =>
                  updateField("education", { ...draft.education, institution: e.target.value })
                }
              />
            </div>
            <div>
              <FieldLabel>Degree / Major</FieldLabel>
              <TextInput
                value={draft.education.degree}
                onChange={(e) =>
                  updateField("education", { ...draft.education, degree: e.target.value })
                }
              />
            </div>
            <div>
              <FieldLabel>City</FieldLabel>
              <TextInput
                value={draft.education.location}
                onChange={(e) =>
                  updateField("education", { ...draft.education, location: e.target.value })
                }
              />
            </div>
          </div>
        </ModuleCard>

        {/* Social Links */}
        <ModuleCard>
          <h2 className="mb-4 text-[15px] font-bold text-white">Contact & Social Links</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel>Email</FieldLabel>
              <TextInput
                type="email"
                value={draft.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>WhatsApp Link</FieldLabel>
              <TextInput
                value={draft.phoneHref}
                onChange={(e) => updateField("phoneHref", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>GitHub URL</FieldLabel>
              <TextInput
                value={draft.github}
                onChange={(e) => updateField("github", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>LinkedIn URL</FieldLabel>
              <TextInput
                value={draft.linkedin}
                onChange={(e) => updateField("linkedin", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Instagram URL</FieldLabel>
              <TextInput
                value={draft.instagram}
                onChange={(e) => updateField("instagram", e.target.value)}
              />
            </div>
            <div>
              <FieldLabel>Spotify Profile URL</FieldLabel>
              <TextInput
                value={draft.spotify}
                onChange={(e) => updateField("spotify", e.target.value)}
              />
            </div>
          </div>
        </ModuleCard>

        {/* Tech Stack Logos */}
        <ModuleCard>
          <h2 className="mb-1 text-[15px] font-bold text-white">Hero Tech Stack Logos</h2>
          <p className="mb-4 text-[12.5px] text-white/45">
            Pilih logo tech stack yang tampil di kartu Hero (idealnya 12 biar rapi 6x2).
          </p>

          <div className="mb-4 flex flex-wrap gap-2">
            {draft.heroTechLogos.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12.5px] font-semibold text-white"
              >
                {tech}
                <button
                  type="button"
                  onClick={() => toggleTech(tech)}
                  aria-label={`Remove ${tech}`}
                  className="cursor-pointer text-white/55 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="mb-4 flex flex-wrap gap-1.5">
            {SUGGESTED_TECHS.filter((t) => !draft.heroTechLogos.includes(t)).map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => toggleTech(tech)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/10 bg-[#171719] px-3 py-1 text-[12px] text-white/65 transition-colors hover:border-white/25 hover:text-white"
              >
                <Plus className="h-3 w-3" />
                {tech}
              </button>
            ))}
          </div>

          <form onSubmit={addCustomTech} className="flex max-w-sm gap-2">
            <TextInput
              placeholder="Tambah tech lain (misal: FastAPI)"
              value={customTech}
              onChange={(e) => setCustomTech(e.target.value)}
            />
            <button
              type="submit"
              className="h-[42px] shrink-0 cursor-pointer rounded-[12px] border border-white/14 bg-white/10 px-4 text-[13px] font-semibold text-white hover:bg-white/18"
            >
              Add
            </button>
          </form>
        </ModuleCard>
      </div>
    </div>
  )
}
