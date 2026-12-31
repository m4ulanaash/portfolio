"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react"
import type { CertificationItem } from "@/data/portfolio"
import { FieldLabel, ModuleActionHeader, ModuleCard, TextInput } from "../admin-primitives"

interface CertificationsModuleProps {
  value: CertificationItem[]
  saving: boolean
  onSave: (next: CertificationItem[]) => Promise<void>
  onReset: () => Promise<void>
}

export function CertificationsModule({
  value,
  saving,
  onSave,
  onReset,
}: CertificationsModuleProps) {
  const [draft, setDraft] = React.useState<CertificationItem[]>(value)
  const [expandedIdx, setExpandedIdx] = React.useState<number | null>(value.length > 0 ? 0 : null)

  React.useEffect(() => {
    setDraft(value)
  }, [value])

  const dirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(value),
    [draft, value],
  )

  const addCert = () => {
    const item: CertificationItem = {
      title: "New Certification",
      issuer: "Dicoding Indonesia · Coding Camp DBS Foundation 2026",
      hours: "40 Jam",
      date: "2026",
      certificateUrl: "https://linkedin.com/in/maulanash1711/details/certifications/",
    }
    setDraft((prev) => [item, ...prev])
    setExpandedIdx(0)
  }

  const updateItem = (idx: number, patch: Partial<CertificationItem>) => {
    setDraft((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)))
  }

  const removeItem = (idx: number) => {
    setDraft((prev) => prev.filter((_, i) => i !== idx))
    setExpandedIdx(null)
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
    setExpandedIdx(idx + delta)
  }

  return (
    <div>
      <ModuleActionHeader
        title="Certifications"
        description="Tambah, edit, atau ubah link sertifikat di Floppy Disk Stack & tab Certifications CV."
        dirty={dirty}
        saving={saving}
        onSave={() => void onSave(draft)}
        onReset={() => void onReset()}
        extra={
          <button
            type="button"
            onClick={addCert}
            className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 text-[12.5px] font-bold text-white transition-colors hover:bg-white/18"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Certification</span>
          </button>
        }
      />

      <div className="space-y-3.5">
        {draft.map((cert, idx) => {
          const open = expandedIdx === idx
          return (
            <ModuleCard key={`${cert.title}-${idx}`} className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setExpandedIdx(open ? null : idx)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-white/12 bg-white/[0.06] font-mono text-[12px] font-bold text-white/75">
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-bold text-white">{cert.title}</p>
                    <p className="truncate text-[12.5px] text-white/50">
                      {cert.hours} · {cert.date} · {cert.issuer}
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
                    onClick={() => removeItem(idx)}
                    aria-label="Delete certification"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {open && (
                <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <FieldLabel>Certificate Title</FieldLabel>
                      <TextInput
                        value={cert.title}
                        onChange={(e) => updateItem(idx, { title: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <FieldLabel>Issuer / Program</FieldLabel>
                      <TextInput
                        value={cert.issuer}
                        onChange={(e) => updateItem(idx, { issuer: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Learning Hours</FieldLabel>
                      <TextInput
                        value={cert.hours}
                        onChange={(e) => updateItem(idx, { hours: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Date</FieldLabel>
                      <TextInput
                        value={cert.date}
                        onChange={(e) => updateItem(idx, { date: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <FieldLabel>Certificate URL</FieldLabel>
                      <div className="flex gap-2">
                        <TextInput
                          value={cert.certificateUrl}
                          onChange={(e) => updateItem(idx, { certificateUrl: e.target.value })}
                        />
                        {cert.certificateUrl && (
                          <a
                            href={cert.certificateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.05] text-white/70 hover:text-white"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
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
