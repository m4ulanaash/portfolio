<div align="center">

<img src="./public/images/preview-hero.png" alt="m4ulanash.pages.dev — Interactive 3D Bento Portfolio" width="900">
<br><br>

# @m4ulanash's portfolio

[Website](https://m4ulanash.pages.dev) &nbsp;&middot;&nbsp; [LinkedIn](https://linkedin.com/in/maulanash1711) &nbsp;&middot;&nbsp; [GitHub](https://github.com/m4ulanaash) &nbsp;&middot;&nbsp; [Instagram](https://instagram.com/m4ulanaa.sh)

![nextjs](https://img.shields.io/static/v1?logo=nextdotjs&label=&message=next.js&color=36465D&logoColor=FFF&style=flat-square)
![react](https://img.shields.io/static/v1?logo=react&label=&message=react&color=36465D&logoColor=61DAFB&style=flat-square)
![typescript](https://img.shields.io/static/v1?logo=typescript&label=&message=typescript&color=36465D&logoColor=3178C6&style=flat-square)
![tailwind](https://img.shields.io/static/v1?logo=tailwindcss&label=&message=tailwind&color=36465D&logoColor=06B6D4&style=flat-square)
![threejs](https://img.shields.io/static/v1?logo=threedotjs&label=&message=three.js&color=36465D&logoColor=FFF&style=flat-square)
![cloudflare](https://img.shields.io/static/v1?logo=cloudflare&label=&message=cloudflare&color=36465D&logoColor=F38020&style=flat-square)

</div>

### about this repo

Source code for [m4ulanash.pages.dev](https://m4ulanash.pages.dev) — personal portfolio of **Maulana Syarif Hidayatullah**, Computer Science student at IPB University focused on modern full-stack web engineering and AI integration. Built with Next.js 16 App Router, Three.js, and Tailwind CSS v4, deployed globally on Cloudflare Workers via OpenNext.

Key interactive features built into this portfolio:

- **3D Digital Pass & Pullable Lanyard**: Hybrid native-HD DOM card paired with a synchronized Three.js WebGL overlay rendering a procedural smoked-PVC eyelet clip and matte-black 3D V-lanyard with spring-pendulum grab-and-pull physics and 180° front/back credential flip.
- **Live Spotify 3D Optical Disc**: Real-time `Now Playing` sync over the [Lanyard](https://github.com/Phineas/lanyard) WebSocket paired with continuous `Top Shuffle` history from [ListenBrainz](https://listenbrainz.org). Dynamically extracts album artwork colors for studio rim lighting and streams full tracks via a hidden YouTube IFrame engine with automatic fallback to official 30s Spotify MP3 previews.
- **Experience & Project Hanging Nametag Rail**: Infinite horizontal side-scroller showcasing 4 production projects (*Setia Tani*, *PORSI*, *IPB Pre-Loved*, *Snapmaster Arcade*) and 4 IPB University organization & leadership roles (*HIMALKOM IPB*, *IEEE SB IPB*, *IT-TODAY 2025*, *GASISMA IPB*) suspended on a brushed-chrome rail with rail-wrapped 3D lanyards and fitted detail modals.
- **Certifications 3.5" 2HD Floppy Disk Deck**: Retro-futuristic 5-disk fan-stacked spring-physics deck highlighting 5 *Coding Camp powered by DBS Foundation 2026* certifications (222+ hours) with direct certificate links.
- **Hexagonal Honeycomb & Live Clock**: 7-cell geometric social cluster, live `Bogor, ID` GMT+7 clock card, pure brand tech-stack logos linking directly to official documentation, 1-click PDF CV download, and zero-backend-friction contact modal via [Web3Forms](https://web3forms.com).
- **Performance & Frame-1 Intro**: Pure-GPU masked typographic intro preloader, `next/dynamic` code-splitting for below-the-fold 3D sections, and `IntersectionObserver` auto-pausing on all off-screen WebGL and `requestAnimationFrame` loops.

<div align="center">
  <table>
    <tr>
      <td align="center" width="50%">
        <img src="./public/images/preview-projects.png" alt="Experience & Project 3D Hanging Nametag Rail" width="100%">
        <br><sub><b>Experience &amp; Project</b> — Infinite 3D Nametag Rail</sub>
      </td>
      <td align="center" width="50%">
        <img src="./public/images/preview-certifications.png" alt="Coding Camp powered by DBS Foundation 3.5-inch 2HD Floppy Disk Stack" width="100%">
        <br><sub><b>Certifications</b> — 3.5" 2HD Floppy Disk Stack</sub>
      </td>
    </tr>
  </table>
</div>

---

### getting started

This project uses [Node.js](https://nodejs.org) (20+) and `npm`.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Useful scripts:

- `npm run dev` — start local Next.js development server
- `npm run build` — production TypeScript check & Next.js build
- `npm run cf:build` — build Cloudflare Workers bundle via `@opennextjs/cloudflare`
- `npm run cf:preview` — build and preview locally in Wrangler
- `npm run cf:deploy` — build and deploy directly to Cloudflare Workers
- `npm run cf:types` — regenerate Cloudflare Workers environment types (`cloudflare-env.d.ts`)

Environment variables go in `.env.local` (names only, never commit secrets — see [`.env.local.example`](./.env.local.example)): `DISCORD_USER_ID`, `LISTENBRAINZ_USERNAME`, `WEB3FORMS_ACCESS_KEY`, and optional `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`.

---

### tech stack

- **Framework & Core**: [Next.js 16](https://nextjs.org), [React 19](https://react.dev), [TypeScript](https://www.typescriptlang.org)
- **Styling & Icons**: [Tailwind CSS v4](https://tailwindcss.com), [tw-animate-css](https://github.com/Wombosvideo/tw-animate-css), [Lucide Icons](https://lucide.dev), [Simple Icons](https://simpleicons.org)
- **3D & Physics**: [Three.js](https://threejs.org), custom critically-damped spring & pendulum engines
- **Live Data & Integrations**: [Lanyard WebSocket](https://github.com/Phineas/lanyard), [ListenBrainz API](https://listenbrainz.org), [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference), [Web3Forms](https://web3forms.com)
- **Edge Deployment**: [Cloudflare Workers](https://workers.cloudflare.com) + [OpenNext](https://opennext.js.org/cloudflare) + [Cloudflare Pages](https://pages.cloudflare.com)

<div align="center">
<sub>Copyright &copy; 2026 Maulana Syarif Hidayatullah (<a href="https://m4ulanash.pages.dev">@m4ulanash</a>). All rights reserved.</sub>
</div>
