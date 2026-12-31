"use client"

import * as React from "react"
import { RotateCcw, Save } from "lucide-react"

export function FieldLabel({
  children,
  hint,
}: {
  children: React.ReactNode
  hint?: string
}) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label className="text-[12px] font-semibold tracking-[0.02em] text-white/75">
        {children}
      </label>
      {hint && <span className="text-[11px] text-white/40">{hint}</span>}
    </div>
  )
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-[42px] w-full rounded-[12px] border border-white/10 bg-[#171719] px-3.5 text-[13.5px] text-white placeholder:text-white/30 transition-colors focus:border-white/30 focus:bg-[#1b1b1e] focus:outline-none ${props.className ?? ""}`}
    />
  )
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`w-full rounded-[12px] border border-white/10 bg-[#171719] px-3.5 py-2.5 text-[13.5px] leading-relaxed text-white placeholder:text-white/30 transition-colors focus:border-white/30 focus:bg-[#1b1b1e] focus:outline-none ${props.className ?? ""}`}
    />
  )
}

export function ModuleCard({
  children,
  className = "",
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-[20px] border border-white/[0.08] bg-[#101010] p-5 sm:p-6 ${className}`}
    >
      {children}
    </div>
  )
}

export function ModuleActionHeader({
  title,
  description,
  dirty,
  saving,
  onSave,
  onReset,
  extra,
}: {
  title: string
  description: string
  dirty: boolean
  saving: boolean
  onSave: () => void
  onReset: () => void
  extra?: React.ReactNode
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-[26px] leading-tight font-extrabold tracking-[-0.03em] text-white sm:text-[30px]">
          {title}
        </h1>
        <p className="mt-1 text-[13.5px] text-white/55">{description}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {extra}
        <button
          type="button"
          onClick={onReset}
          disabled={saving}
          className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 text-[12.5px] font-semibold text-white/70 transition-colors hover:border-white/24 hover:bg-white/10 hover:text-white disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset Default</span>
        </button>
        <button
          type="button"
          onClick={onSave}
          disabled={saving || !dirty}
          className="inline-flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 text-[13px] font-bold text-black transition-all hover:bg-white/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/45"
        >
          <Save className="h-3.5 w-3.5" />
          <span>{saving ? "Saving..." : dirty ? "Save Changes" : "Saved"}</span>
        </button>
      </div>
    </div>
  )
}
