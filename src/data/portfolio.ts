import type { HelixProject } from "@/components/ui/helix-ribbon-hero"

export interface ProjectItem {
  id: string
  index: string
  title: string
  subtitle: string
  category: string
  stack: string[]
  image: string
  liveUrl?: string
  githubUrl: string
  highlights: string[]
}

export interface ExperienceItem {
  id: string
  shortTitle: string
  period: string
  role: string
  organization: string
  impact: string
  tag: string
  logo: string
}

export interface SkillGroup {
  number: string
  title: string
  description: string
  items: string[]
}

export interface CertificationItem {
  title: string
  issuer: string
  hours: string
  date: string
  certificateUrl: string
}

export const PROFILE = {
  fullName: "Maulana Syarif Hidayatullah",
  shortName: "Maulana’",
  brand: "Maulana S.H.",
  role: "Web Developer & AI Enthusiast",
  subtitle: "Mahasiswa S1 Ilmu Komputer — IPB University",
  location: "Kabupaten Bogor, Indonesia",
  email: "maulanash1117@gmail.com",
  phone: "+62 813-2653-9780",
  phoneHref: "https://wa.me/6281326539780",
  linkedin: "https://linkedin.com/in/maulanash1711",
  github: "https://github.com/m4ulanaash",
  instagram: "https://instagram.com/m4ulanaa.sh",
  spotify: "https://open.spotify.com/user/31ksni5igo3atq7boqwfqlrtvhry?si=b6a64aa95f444156",
  heroBio:
    "Full-stack web developer & AI enthusiast at IPB University building production Next.js apps, Gemini AI workflows, serverless cloud systems, and secure PostgreSQL architectures.",
  summary:
    "Mahasiswa S1 Ilmu Komputer di IPB University yang berfokus pada pengembangan web full-stack modern (Next.js, TypeScript, React) dan integrasi AI. Berpengalaman membangun aplikasi web siap produksi dengan API LLM (Google Gemini AI), integrasi CMS, infrastruktur serverless, serta keamanan basis data (PostgreSQL RLS, RBAC). Memiliki kemampuan kepemimpinan, komunikasi, dan kerja sama tim yang teruji melalui berbagai organisasi dan kegiatan mahasiswa berskala nasional.",
  education: {
    institution: "IPB University",
    location: "Bogor, Indonesia",
    degree: "S1 Ilmu Komputer",
    period: "2024 – Perkiraan Lulus 2028",
  },
}

export const HERO_LINKS = [
  { label: "Home", href: "#home" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Experience", href: "#experience" },
  { label: "Contact", href: "#contact" },
]

export const HELIX_PROJECTS: HelixProject[] = [
  // First 6 land in the closing grid (with anchor links straight to their showcase)
  { src: "/images/setia-tani.svg", title: "Setia Tani — UMKM & AAA Security", href: "#project-setia-tani" },
  { src: "/images/porsi.svg", title: "PORSI — AI Finance Advisor", href: "#project-porsi" },
  { src: "/images/ipb-preloved.svg", title: "IPB Pre-Loved — Serverless Market", href: "#project-ipb-preloved" },
  { src: "/images/snapmaster-arcade.svg", title: "Snapmaster Arcade — CV Game", href: "#project-snapmaster" },
  { src: "/images/ai-cloud.svg", title: "AI & Cloud Security Systems", href: "#skills" },
  { src: "/images/leadership.svg", title: "IPB Leadership & Coding Camp", href: "#experience" },
  // Next 6 ride the 3D helix ribbon for a rich 12-card spin
  { src: "/images/porsi.svg", title: "Gemini AI Pipeline" },
  { src: "/images/setia-tani.svg", title: "Sanity CMS & SEO" },
  { src: "/images/ipb-preloved.svg", title: "Cloudflare D1 & R2" },
  { src: "/images/snapmaster-arcade.svg", title: "Godot + Python UDP" },
  { src: "/images/ai-cloud.svg", title: "PostgreSQL RLS & RBAC" },
  { src: "/images/leadership.svg", title: "HIMALKOM & IEEE IPB" },
]

export const PROJECTS: ProjectItem[] = [
  {
    id: "project-setia-tani",
    index: "01",
    title: "Setia Tani",
    subtitle: "Website UMKM, Katalog Produk & Keamanan AAA",
    category: "Full-Stack Web · CMS · Security",
    stack: ["Next.js", "TypeScript", "Sanity CMS", "Prisma", "RBAC", "Technical SEO"],
    image: "/images/setia-tani.png",
    liveUrl: "https://setia-tani.vercel.app",
    githubUrl: "https://github.com/m4ulanaash/setia_tani",
    highlights: [
      "Membangun website UMKM responsif dan katalog produk lokal dinamis menggunakan Next.js, TypeScript, dan Sanity CMS untuk pengelolaan konten yang fleksibel.",
      "Menerapkan optimasi performa web dan Technical SEO, termasuk kompresi aset WebP, struktur semantic HTML, dan konfigurasi metadata SEO.",
      "Mengimplementasikan arsitektur keamanan AAA yang mencakup autentikasi pengguna, Role-Based Access Control (RBAC), dan pencatatan audit trail.",
    ],
  },
  {
    id: "project-porsi",
    index: "02",
    title: "PORSI",
    subtitle: "Aplikasi Keuangan Pribadi & Gemini AI Monthly Advisor",
    category: "AI Integration · Fintech · PostgreSQL RLS",
    stack: ["Next.js", "TypeScript", "Supabase", "Gemini AI", "Zod", "Vitest"],
    image: "/images/porsi.png",
    liveUrl: "https://porsi-uang.vercel.app",
    githubUrl: "https://github.com/m4ulanaash/porsi",
    highlights: [
      "Mengembangkan aplikasi keuangan pribadi full-stack dengan fitur pencatatan cepat di bawah 10 detik, akuntansi 4 pos bulanan, serta mesin penilaian kesiapan investasi.",
      "Mengintegrasikan Google Gemini AI (@google/genai) dengan agregasi data bebas PII di sisi server, validasi skema Zod, dan deteksi perubahan data via SHA-256.",
      "Mengamankan data multi-pengguna menggunakan PostgreSQL Row Level Security (RLS), composite foreign key anti-IDOR, serta pengujian otomatis dengan Vitest.",
    ],
  },
  {
    id: "project-ipb-preloved",
    index: "03",
    title: "IPB Pre-Loved",
    subtitle: "Marketplace Kampus Berbasis Serverless",
    category: "Cloud-Native · Edge SQL · Marketplace",
    stack: ["Next.js 15", "React 19", "Cloudflare Pages", "D1 & R2", "Drizzle ORM", "Tailwind CSS 4", "Docker"],
    image: "/images/ipb-preloved.png",
    liveUrl: "https://ipbpreloved.my.id",
    githubUrl: "https://github.com/rafaelatantya/IPB-Pre-Loved",
    highlights: [
      "Berkolaborasi membangun marketplace kampus cloud-native yang di-deploy pada Cloudflare Pages dengan Cloudflare D1 (SQL), Cloudflare R2 (object storage), dan Drizzle ORM.",
      "Membangun antarmuka responsif menggunakan Tailwind CSS 4 serta menerapkan validasi data dengan Zod dan lingkungan pengembangan berbasis Docker.",
    ],
  },
  {
    id: "project-snapmaster",
    index: "04",
    title: "Snapmaster Arcade",
    subtitle: "Game Interaktif Berbasis Computer Vision",
    category: "Computer Vision · Game Dev · Real-Time UDP",
    stack: ["Godot Engine", "GDScript", "Python", "Computer Vision", "UDP"],
    image: "/images/snapmaster-arcade.png",
    githubUrl: "https://github.com/ultra-dot/Snapmaster-Arcade",
    highlights: [
      "Mengembangkan game arcade interaktif yang menghubungkan pelacakan gerakan real-time berbasis Python dengan Godot Engine melalui komunikasi UDP berlatensi rendah.",
    ],
  },
]

export const SKILL_GROUPS: SkillGroup[] = [
  {
    number: "01",
    title: "Pengembangan Web",
    description: "Modern typed frontend & full-stack web architecture dengan pengujian otomatis.",
    items: [
      "TypeScript",
      "JavaScript (ES6+)",
      "Next.js",
      "React",
      "Tailwind CSS",
      "HTML5 (Semantic)",
      "CSS3",
      "Node.js",
      "REST API",
      "Zod",
      "Vitest",
    ],
  },
  {
    number: "02",
    title: "Backend, CMS & Cloud",
    description: "Infrastruktur serverless, database security (RLS/RBAC), dan headless CMS.",
    items: [
      "Supabase (PostgreSQL, RLS)",
      "Prisma",
      "Drizzle ORM",
      "Sanity CMS",
      "Cloudflare Pages",
      "Cloudflare D1 & R2",
      "Vercel",
      "Docker",
      "Git / GitHub",
    ],
  },
  {
    number: "03",
    title: "AI & Optimasi Web",
    description: "Integrasi LLM siap produksi, structured outputs, serta performa Core Web Vitals.",
    items: [
      "Google Gemini AI API",
      "Structured Output",
      "Prompt Engineering",
      "Technical SEO",
      "WebP Optimization",
      "Core Web Vitals",
    ],
  },
  {
    number: "04",
    title: "Bahasa & Tools Lainnya",
    description: "Eksplorasi computer vision, database scripting, dan interactive game engine.",
    items: ["Python", "SQL (PL/pgSQL)", "GDScript (Godot Engine)", "VS Code"],
  },
]

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: "exp-himalkom",
    shortTitle: "HIMALKOM IPB",
    period: "2026 – 2027",
    role: "Staf Internal",
    organization: "Himpunan Mahasiswa Ilmu Komputer (HIMALKOM) IPB",
    impact:
      "Memfasilitasi operasional internal himpunan, program keterlibatan anggota, dan alur kerja kolaboratif antar-pengurus.",
    tag: "Organization",
    logo: "/images/orgs/himalkom.png",
  },
  {
    id: "exp-ieee",
    shortTitle: "IEEE SB IPB",
    period: "2025 – 2026",
    role: "Staf Internal Development",
    organization: "IEEE Student Branch IPB",
    impact:
      "Mendukung pengembangan kapasitas anggota, program pelatihan internal, dan koordinasi antar-divisi di lingkungan organisasi.",
    tag: "Leadership",
    logo: "/images/orgs/ieee-sb-ipb.png",
  },
  {
    id: "exp-ittoday",
    shortTitle: "IT-TODAY 2025",
    period: "2025",
    role: "Staf Hubungan Masyarakat",
    organization: "IT-TODAY 2025, HIMALKOM IPB",
    impact:
      "Mengelola komunikasi eksternal, publikasi, dan promosi untuk kompetisi IT tingkat nasional yang diselenggarakan oleh HIMALKOM IPB.",
    tag: "National Event",
    logo: "/images/orgs/ittoday-2025.png",
  },
  {
    id: "exp-gasisma",
    shortTitle: "GASISMA IPB",
    period: "Des 2024 – Jan 2025",
    role: "Ketua Pelaksana · IGTS 2025",
    organization: "IPB Goes to School 2025, GASISMA (Keluarga Mahasiswa Madura)",
    impact:
      "Memimpin perencanaan dan pelaksanaan program sosialisasi pengenalan kampus IPB di 4 kabupaten/kota di Madura, menjangkau 5 sekolah dan lebih dari 1.000 siswa SMA.",
    tag: "Project Lead",
    logo: "/images/orgs/gasisma.jpg",
  },
]

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: "Belajar Fundamental Front-End Web Development",
    issuer: "Dicoding Indonesia · Coding Camp DBS Foundation 2026",
    hours: "80 Jam",
    date: "Okt 2026",
    certificateUrl: "https://linkedin.com/in/maulanash1711/details/certifications/",
  },
  {
    title: "Belajar Dasar Pemrograman JavaScript",
    issuer: "Dicoding Indonesia · Coding Camp DBS Foundation 2026",
    hours: "46 Jam",
    date: "Agu 2026",
    certificateUrl: "https://linkedin.com/in/maulanash1711/details/certifications/",
  },
  {
    title: "Belajar Membuat Front-End Web untuk Pemula",
    issuer: "Dicoding Indonesia · Coding Camp DBS Foundation 2026",
    hours: "45 Jam",
    date: "Agu 2026",
    certificateUrl: "https://linkedin.com/in/maulanash1711/details/certifications/",
  },
  {
    title: "Belajar Dasar Pemrograman Web",
    issuer: "Dicoding Indonesia · Coding Camp DBS Foundation 2026",
    hours: "41 Jam",
    date: "Agu 2026",
    certificateUrl: "https://linkedin.com/in/maulanash1711/details/certifications/",
  },
  {
    title: "Belajar Dasar AI",
    issuer: "Dicoding Indonesia · Coding Camp DBS Foundation 2026",
    hours: "10 Jam",
    date: "Agu 2026",
    certificateUrl: "https://linkedin.com/in/maulanash1711/details/certifications/",
  },
]
