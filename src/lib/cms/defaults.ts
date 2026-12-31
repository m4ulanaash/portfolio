import {
  CERTIFICATIONS,
  EXPERIENCES,
  PROFILE,
  PROJECTS,
} from "@/data/portfolio"
import { DRIVE_GALLERY_FOLDER_ID } from "@/data/gallery"
import type { CmsSectionKey, PortfolioCmsData } from "./types"

export const DEFAULT_HERO_TECH_LOGOS: string[] = [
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

export function getDefaultCmsData(): PortfolioCmsData {
  return {
    profile: {
      fullName: PROFILE.fullName,
      handle: "m4ulanash",
      shortName: PROFILE.shortName,
      brand: PROFILE.brand,
      role: PROFILE.role,
      subtitle: PROFILE.subtitle,
      location: PROFILE.location,
      email: PROFILE.email,
      phone: PROFILE.phone,
      phoneHref: PROFILE.phoneHref,
      linkedin: PROFILE.linkedin,
      github: PROFILE.github,
      instagram: PROFILE.instagram,
      spotify: PROFILE.spotify,
      heroBio:
        "at IPB University building production Next.js apps, Gemini AI workflows, serverless edge systems, and secure PostgreSQL architectures.",
      summary: PROFILE.summary,
      heroTechLogos: [...DEFAULT_HERO_TECH_LOGOS],
      education: {
        institution: PROFILE.education.institution,
        location: PROFILE.education.location,
        degree: PROFILE.education.degree,
      },
    },
    projects: PROJECTS.map((p) => ({
      ...p,
      stack: [...p.stack],
      highlights: [...p.highlights],
    })),
    experiences: EXPERIENCES.map((e) => ({ ...e })),
    certifications: CERTIFICATIONS.map((c) => ({ ...c })),
    gallery: {
      enableDriveSync: true,
      driveFolderId: DRIVE_GALLERY_FOLDER_ID,
      uploadedPhotos: [],
      overrides: {},
    },
    updatedAt: new Date(0).toISOString(),
  }
}

export function mergeCmsData(
  raw: Partial<PortfolioCmsData> | null | undefined,
): PortfolioCmsData {
  const defaults = getDefaultCmsData()
  if (!raw || typeof raw !== "object") return defaults

  return {
    profile: {
      ...defaults.profile,
      ...(raw.profile ?? {}),
      heroTechLogos: Array.isArray(raw.profile?.heroTechLogos)
        ? raw.profile.heroTechLogos.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
        : defaults.profile.heroTechLogos,
      education: {
        ...defaults.profile.education,
        ...(raw.profile?.education ?? {}),
      },
    },
    projects: Array.isArray(raw.projects) ? raw.projects : defaults.projects,
    experiences: Array.isArray(raw.experiences) ? raw.experiences : defaults.experiences,
    certifications: Array.isArray(raw.certifications)
      ? raw.certifications
      : defaults.certifications,
    gallery: {
      enableDriveSync:
        typeof raw.gallery?.enableDriveSync === "boolean"
          ? raw.gallery.enableDriveSync
          : defaults.gallery.enableDriveSync,
      driveFolderId:
        typeof raw.gallery?.driveFolderId === "string" && raw.gallery.driveFolderId.trim()
          ? raw.gallery.driveFolderId.trim()
          : defaults.gallery.driveFolderId,
      uploadedPhotos: Array.isArray(raw.gallery?.uploadedPhotos)
        ? raw.gallery.uploadedPhotos
        : defaults.gallery.uploadedPhotos,
      overrides:
        raw.gallery?.overrides && typeof raw.gallery.overrides === "object"
          ? raw.gallery.overrides
          : defaults.gallery.overrides,
    },
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : defaults.updatedAt,
  }
}

export const CMS_SECTION_KEYS: CmsSectionKey[] = [
  "profile",
  "projects",
  "experiences",
  "certifications",
  "gallery",
]
