"use client"

import * as React from "react"
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react"
import type { ProjectItem } from "@/data/portfolio"
import {
  FieldLabel,
  ModuleActionHeader,
  ModuleCard,
  TextArea,
  TextInput,
} from "../admin-primitives"

interface ProjectsModuleProps {
  value: ProjectItem[]
  saving: boolean
  onSave: (next: ProjectItem[]) => Promise<void>
  onReset: () => Promise<void>
}

export function ProjectsModule({ value, saving, onSave, onReset }: ProjectsModuleProps) {
  const [draft, setDraft] = React.useState<ProjectItem[]>(value)
  const [expandedId, setExpandedId] = React.useState<string | null>(value[0]?.id ?? null)

  React.useEffect(() => {
    setDraft(value)
  }, [value])

  const dirty = React.useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(value),
    [draft, value],
  )

  const reindex = (items: ProjectItem[]): ProjectItem[] =>
    items.map((item, idx) => ({
      ...item,
      index: String(idx + 1).padStart(2, "0"),
    }))

  const addProject = () => {
    const id = `project-${Date.now()}`
    const nextItem: ProjectItem = {
      id,
      index: String(draft.length + 1).padStart(2, "0"),
      title: "New Project",
      subtitle: "Deskripsi singkat proyek",
      category: "Full-Stack Web",
      stack: ["Next.js", "TypeScript"],
      image: "/images/setia-tani.png",
      liveUrl: "",
      githubUrl: "https://github.com/m4ulanaash",
      highlights: ["Highlight utama proyek ini."],
    }
    setDraft((prev) => reindex([nextItem, ...prev]))
    setExpandedId(id)
  }

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    setDraft((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const removeProject = (id: string) => {
    setDraft((prev) => reindex(prev.filter((item) => item.id !== id)))
    if (expandedId === id) setExpandedId(null)
  }

  const moveProject = (idx: number, delta: -1 | 1) => {
    setDraft((prev) => {
      const target = idx + delta
      if (target < 0 || target >= prev.length) return prev
      const copy = [...prev]
      const [moved] = copy.splice(idx, 1)
      copy.splice(target, 0, moved)
      return reindex(copy)
    })
  }

  return (
    <div>
      <ModuleActionHeader
        title="Projects"
        description="Tambah, edit, hapus, atau ubah urutan kartu proyek di 3D Nametag Rack & Detail Profile."
        dirty={dirty}
        saving={saving}
        onSave={() => void onSave(draft)}
        onReset={() => void onReset()}
        extra={
          <button
            type="button"
            onClick={addProject}
            className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 text-[12.5px] font-bold text-white transition-colors hover:bg-white/18"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Project</span>
          </button>
        }
      />

      <div className="space-y-3.5">
        {draft.map((project, idx) => {
          const open = expandedId === project.id
          return (
            <ModuleCard key={project.id} className="p-4 sm:p-5">
              {/* Row Header */}
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : project.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                >
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-[10px] border border-white/10 bg-black">
                    {project.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.image}
                        alt={project.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] text-white/40">{project.index}</span>
                      <p className="truncate text-[15px] font-bold text-white">{project.title}</p>
                    </div>
                    <p className="truncate text-[12.5px] text-white/50">{project.subtitle}</p>
                  </div>
                </button>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moveProject(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/12 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveProject(idx, 1)}
                    disabled={idx === draft.length - 1}
                    aria-label="Move down"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 hover:bg-white/12 hover:text-white disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeProject(project.id)}
                    aria-label="Delete project"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Expanded Editor */}
              {open && (
                <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel>Project Title</FieldLabel>
                      <TextInput
                        value={project.title}
                        onChange={(e) => updateProject(project.id, { title: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel>Category</FieldLabel>
                      <TextInput
                        value={project.category}
                        onChange={(e) => updateProject(project.id, { category: e.target.value })}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <FieldLabel>Subtitle</FieldLabel>
                      <TextInput
                        value={project.subtitle}
                        onChange={(e) => updateProject(project.id, { subtitle: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel hint="Path /images/... atau URL https://...">
                        Cover Image URL
                      </FieldLabel>
                      <TextInput
                        value={project.image}
                        onChange={(e) => updateProject(project.id, { image: e.target.value })}
                      />
                    </div>
                    <div>
                      <FieldLabel hint="Pisahkan dengan koma">Tech Stack</FieldLabel>
                      <TextInput
                        value={project.stack.join(", ")}
                        onChange={(e) =>
                          updateProject(project.id, {
                            stack: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </div>
                    <div>
                      <FieldLabel hint="Opsional">Live Demo URL</FieldLabel>
                      <div className="flex gap-2">
                        <TextInput
                          placeholder="https://..."
                          value={project.liveUrl ?? ""}
                          onChange={(e) =>
                            updateProject(project.id, {
                              liveUrl: e.target.value.trim() || undefined,
                            })
                          }
                        />
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[12px] border border-white/10 bg-white/[0.05] text-white/70 hover:text-white"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                    <div>
                      <FieldLabel>GitHub URL</FieldLabel>
                      <TextInput
                        value={project.githubUrl}
                        onChange={(e) => updateProject(project.id, { githubUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <FieldLabel hint="1 baris = 1 bullet highlight">Highlights</FieldLabel>
                    <TextArea
                      rows={4}
                      value={project.highlights.join("\n")}
                      onChange={(e) =>
                        updateProject(project.id, {
                          highlights: e.target.value
                            .split("\n")
                            .map((line) => line.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </ModuleCard>
          )
        })}

        {draft.length === 0 && (
          <ModuleCard className="py-10 text-center text-[13.5px] text-white/45">
            Belum ada proyek. Klik <strong>Add Project</strong> di atas buat nambah proyek baru.
          </ModuleCard>
        )}
      </div>
    </div>
  )
}
