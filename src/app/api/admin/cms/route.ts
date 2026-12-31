import { NextResponse } from "next/server"
import { revalidatePath } from "next/cache"
import { isAdminAuthenticated } from "@/lib/cms/auth"
import { CMS_SECTION_KEYS } from "@/lib/cms/defaults"
import {
  getCmsState,
  resetCmsSection,
  saveCmsData,
  saveCmsSection,
} from "@/lib/cms/storage"
import type { CmsSectionKey, PortfolioCmsData } from "@/lib/cms/types"

function isSectionKey(val: unknown): val is CmsSectionKey {
  return typeof val === "string" && CMS_SECTION_KEYS.includes(val as CmsSectionKey)
}

function revalidatePortfolioRoutes() {
  try {
    revalidatePath("/")
    revalidatePath("/gallery")
  } catch {
    // Safe no-op if called outside full Next cache lifecycle
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  const state = await getCmsState()
  return NextResponse.json(state, { headers: { "Cache-Control": "no-store" } })
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  let body: { section?: unknown; value?: unknown; data?: PortfolioCmsData }
  try {
    body = (await request.json()) as {
      section?: unknown
      value?: unknown
      data?: PortfolioCmsData
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  if (body.section !== undefined) {
    if (!isSectionKey(body.section)) {
      return NextResponse.json({ error: "Unknown CMS module section" }, { status: 400 })
    }
    const result = await saveCmsSection(
      body.section,
      body.value as PortfolioCmsData[typeof body.section],
    )
    revalidatePortfolioRoutes()
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })
  }

  if (body.data && typeof body.data === "object") {
    const result = await saveCmsData(body.data)
    revalidatePortfolioRoutes()
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })
  }

  return NextResponse.json(
    { error: "Provide either { section, value } or { data }" },
    { status: 400 },
  )
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const sectionParam = searchParams.get("section")
  const section = isSectionKey(sectionParam) ? sectionParam : undefined

  const result = await resetCmsSection(section)
  revalidatePortfolioRoutes()
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })
}
