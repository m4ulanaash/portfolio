import type { LucideIcon } from "lucide-react"
import { Award, Briefcase, Camera, FolderKanban, User } from "lucide-react"
import type { CmsSectionKey, PortfolioCmsData } from "@/lib/cms/types"

export interface AdminModuleDescriptor {
  id: CmsSectionKey
  label: string
  shortLabel: string
  description: string
  icon: LucideIcon
  getCount?: (data: PortfolioCmsData) => number
}

/**
 * Modular Admin Registry
 * ----------------------
 * Untuk menambah modul baru di masa depan (mis. Blog, Music, Testimonials):
 * 1. Tambahkan field-nya di `PortfolioCmsData` (`src/lib/cms/types.ts`)
 * 2. Buat komponen modul di `src/components/admin/modules/<nama>-module.tsx`
 * 3. Daftarkan 1 objek di array `ADMIN_MODULES` ini dan render di `AdminShell`.
 */
export const ADMIN_MODULES: AdminModuleDescriptor[] = [
  {
    id: "profile",
    label: "Profile & Bio",
    shortLabel: "Profile",
    description: "Identity, bio, socials & tech stack",
    icon: User,
  },
  {
    id: "projects",
    label: "Projects",
    shortLabel: "Projects",
    description: "3D nametag rack & project modals",
    icon: FolderKanban,
    getCount: (d) => d.projects.length,
  },
  {
    id: "experiences",
    label: "Experience",
    shortLabel: "Experience",
    description: "Organizations & leadership cards",
    icon: Briefcase,
    getCount: (d) => d.experiences.length,
  },
  {
    id: "certifications",
    label: "Certifications",
    shortLabel: "Certs",
    description: "Coding Camp floppy disk stack",
    icon: Award,
    getCount: (d) => d.certifications.length,
  },
  {
    id: "gallery",
    label: "Gallery & Drive",
    shortLabel: "Gallery",
    description: "Google Drive folder & photo captions",
    icon: Camera,
  },
]
