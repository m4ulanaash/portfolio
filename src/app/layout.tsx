import type { Metadata } from "next"
import { DM_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const dmSans = DM_Sans({
  weight: ["400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Maulana Syarif Hidayatullah — Web Developer & AI Enthusiast",
  description:
    "Personal portfolio of Maulana Syarif Hidayatullah (@m4ulanash) — Computer Science student at IPB University specializing in Next.js, TypeScript, Google Gemini AI, serverless cloud infrastructure, and PostgreSQL security.",
  keywords: [
    "Maulana Syarif Hidayatullah",
    "m4ulanash",
    "Web Developer",
    "AI Enthusiast",
    "IPB University",
    "Next.js",
    "TypeScript",
    "Gemini AI",
    "Portfolio",
  ],
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`dark ${dmSans.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="min-h-screen bg-black text-white selection:bg-emerald-400/30 selection:text-white">
        {children}
      </body>
    </html>
  )
}
