"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react"
import type { ExperienceItem } from "@/data/portfolio"
import {
  FieldLabel,
  ModuleActionHeader,
  ModuleCard,
  TextArea,
  TextInput,
} from "../admin-primitives"

interface ExperienceModuleProps {
  value: ExperienceItem[]
  saving: boolean
  onSave: (next: ExperienceItem[]) => Promise<void>
  onReset: () => Promise<void>
}

export function ExperienceModule({ value, saving, onSave, onReset }: ExperienceModuleProps) {
  const [draft, setDraft] = React.useState<ExperienceItem[]>(value)
  const [expandedId, setExpandedId] = React.useState<string | null>(value[0]?.id ?? null)

  React.useEffect(() => {
    setDraft(value)
  }, [value])

  const dirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(value),
    [draft, value],
  )

  const addExperience = () => {
    const id = `exp-${Date.now()}`
    const item: ExperienceItem = {
      id,
      shortTitle: "New Organization",
      period: "2026",
      role: "Role / Posisi",
      organization: "Nama Lengkap Organisasi / Acara",
      impact: "Jelaskan kontribusi dan dampak yang dikerjakan di sini.",
      tag: "Organization",
      logo: "/images/orgs/himalkom.png",
    }
    setDraft((prev) => [item, ...prev])
    setExpandedId(id)
  }

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    setDraft((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const removeItem = (id: string) => {
    setDraft((prev) => prev.filter((item) => item.id !== id))
    if (expandedId === id) setExpandedId(null)
  }

  const moveItem = (idx: number, delta: -1 | 1) => {
    setDraft((prev) => {
      const target = idx + delta
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(idx, 1)
      copy.splice(target, 0, moved)
      return copy
    })
  }

  return (
    <div>
      <ModuleActionHeader
        title="Experience & Leadership"
        description="Kelola kartu organisasi, kepanitiaan, dan leadership yang tampil di 3D Rack & Detail Profile."
        dirty={dirty}
        saving={saving}
        onSave={() => void onSave(draft)}
        onReset={() => void onReset()}
        extra={
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 text-[12.5px] font-bold text-white transition-colors hover:bg-white/18"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Experience</span>
          </button>
        }
      />

      <div className="space-y-3.5">
        {draft.map((exp, idx) => {
          const open = expandedId === exp.id
          return (
            <ModuleCard key={exp.id} className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : exp.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-white/12 bg-white p-1.5">
                    {exp.logo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={exp.logo}
                        alt={exp.shortTitle}
                        className="max-h-full max-w-full object-contain"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[15px] font-bold text-white">{exp.shortTitle}</p>
                      <span className="rounded-full border border-white/12 bg-white/[0.05] px-2 py-0.5 text-[10.5px] text-white/60">
                        {exp.tag}
                      </span>
                    </div>
                    <p className="truncate text-[12.5px] text-white/50">
                      {exp.role} · {exp.period}
                    </p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/12 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === draft.length - 1}
                    aria-label="Move down"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/12 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(exp.id)}
                    aria-label="Delete experience"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {open && (
                <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel hint="Judul pendek di Namecard">Short Title</FieldLabel>
                      <TextInput
                        value={exp.shortTitle}
                        onChange={(e) => updateItem(exp.id, { shortTitle: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Tag / Badge</FieldLabel>
                      <TextInput
                        value={exp.tag}
                        onChange={(e) => updateItem(exp.id, { tag: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Role</FieldLabel>
                      <TextInput
                        value={exp.role}
                        onChange={(e) => updateItem(exp.id, { role: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Period</FieldLabel>
                      <TextInput
                        value={exp.period}
                        onChange={(e) => updateItem(exp.id, { period: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Organization Name</FieldLabel>
                      <TextInput
                        value={exp.organization}
                        onChange={(e) => updateItem(exp.id, { organization: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel hint="Path /images/orgs/... atau URL https://...">
                        Logo URL
                      </FieldLabel>
                      <TextInput
                        value={exp.logo}
                        onChange={(e) => updateItem(exp.id, { logo: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <FieldLabel>Impact / Description</FieldLabel>
                    <TextArea
                      rows={3}
                      value={exp.impact}
                      onChange={(e) => updateItem(exp.id, { impact: e.target.value })}
                    />
                  </div>
                </div>
              )}
            </ModuleCard>
          )
        })}
      </div>
    </div>
  )
}
