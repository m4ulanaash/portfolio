import type {
  CertificationItem,
  ExperienceItem,
  ProjectItem,
} from "@/data/portfolio"

export interface CmsProfile {
  fullName: string
  handle: string
  shortName: string
  brand: string
  role: string
  subtitle: string
  location: string
  email: string
  phone: string
  phoneHref: string
  linkedin: string
  github: string
  instagram: string
  spotify: string
  heroBio: string
  summary: string
  heroTechLogos: string[]
  education: {
    institution: string
    location: string
    degree: string
  }
}

export interface GalleryPhotoOverride {
  caption?: string
  location?: string
  category?: string
  hidden?: boolean
  order?: number
}

export interface UploadedGalleryPhoto {
  id: string
  width: number
  height: number
  caption: string
  location: string
  category: string
  hidden?: boolean
  createdAt: string
}

export interface CmsGalleryConfig {
  enableDriveSync: boolean
  driveFolderId: string
  uploadedPhotos: UploadedGalleryPhoto[]
  overrides: Record<string, GalleryPhotoOverride>
}

export interface PortfolioCmsData {
  profile: CmsProfile
  projects: ProjectItem[]
  experiences: ExperienceItem[]
  certifications: CertificationItem[]
  gallery: CmsGalleryConfig
  updatedAt: string
}

export type CmsSectionKey =
  | "profile"
  | "projects"
  | "experiences"
  | "certifications"
  | "gallery"
