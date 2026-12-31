"use client"

import * as React from "react"
import Link from "next/link"
import * as THREE from "three"
import { Camera } from "lucide-react"
import { PROFILE } from "@/data/portfolio"
import type { CmsProfile } from "@/lib/cms/types"
import {
  createBadgeClipGroup,
  createDynamicLanyardMesh,
  setupAxiStudioLighting,
  type BadgeClipSpec,
} from "./three-badge-clip"
import { TechLogoBadge } from "./tech-logo"

const PASS_LOGOS = [
  "Next.js",
  "React",
  "TypeScript",
  "Gemini AI",
  "Supabase",
  "Cloudflare",
  "Python",
  "Godot",
]

interface DigitalPass3DProps {
  onOpenProfile: () => void
  profile?: CmsProfile
}

const DEG2RAD = Math.PI / 180
const PERSPECTIVE_PX = 1250

/**
 * Razor-sharp Native HD HTML/DOM Digital Pass + Interactive Pullable 3D Lanyard & Smoked-PVC Eyelet Clip:
 * - Card face & back credentials stay 100% crisp native DOM (zero texture blur!)
 * - Single transparent Three.js overlay renders BOTH the smooth organic double-loop smoked-PVC clip
 *   AND a flexible matte-black 3D V-lanyard physically threading THROUGH the clip's upper eyelet hole!
 * - Grab & pull the pass anywhere to stretch & swing it on spring-pendulum physics; tap/click or press
 *   "Flip" to spin 180° to the back credentials face.
 */
export function DigitalPass3D({ onOpenProfile, profile }: DigitalPass3DProps) {
  const activeProfile = profile ?? {
    ...PROFILE,
    handle: "m4ulanash",
    heroTechLogos: PASS_LOGOS,
  }
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const clipHostRef = React.useRef<HTMLDivElement | null>(null)
  const cardWrapRef = React.useRef<HTMLDivElement | null>(null)
  const holoSheenRef = React.useRef<HTMLDivElement | null>(null)
  const specSheenRef = React.useRef<HTMLDivElement | null>(null)

  const [flipped, setFlipped] = React.useState(false)
  const [dragging, setDragging] = React.useState(false)

  // Interactive grab-and-pull 2D/3D spring-pendulum + flip physics state
  const phys = React.useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    rx: 3,
    ry: -8,
    rz: -2,
    vrx: 0,
    vry: 0,
    vrz: 0,
    tx: 0,
    ty: 0,
    trx: 3,
    hoverOffsetY: -8,
    trz: -2,
    flipBaseY: 0,
    isDragging: false,
    dragStartX: 0,
    dragStartY: 0,
    dragOriginX: 0,
    dragOriginY: 0,
    didDragDist: 0,
    hovering: false,
    gx: 35,
    gy: 28,
    phase: 0,
  })

  const toggleFlip = React.useCallback(() => {
    const p = phys.current
    const currentSnap = Math.round(p.flipBaseY / 180) * 180
    p.flipBaseY = currentSnap + 180
    p.vry += 240
    p.vrz += 28
    setFlipped((f) => !f)
  }, [])

  React.useEffect(() => {
    const stageEl = stageRef.current
    const clipHost = clipHostRef.current
    const cardEl = cardWrapRef.current
    if (!stageEl || !clipHost || !cardEl) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(26, 1, 10, 4000)
    camera.position.set(0, 0, PERSPECTIVE_PX)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    renderer.domElement.style.display = "block"
    clipHost.appendChild(renderer.domElement)

    const disposeStudio = setupAxiStudioLighting(renderer, scene)

    // Master rig synced 1:1 to the HTML card's center & 3D rotation
    const clipRig = new THREE.Group()
    scene.add(clipRig)

    // Smooth matte-black 3D V-lanyard physically threading through the clip's upper eyelet hole!
    const lanyard = createDynamicLanyardMesh()
    scene.add(lanyard.mesh)

    let activeGeoms: THREE.BufferGeometry[] = []
    let activeMats: THREE.Material[] = []
    let stageH = stageEl.clientHeight || 560
    let cardCenterY = stageH / 2
    let lastCardW = 0
    let lastCardH = 0
    let eyeletLocalY = 250

    const rebuildClipForCardSize = (cw: number, ch: number) => {
      while (clipRig.children.length > 0) {
        clipRig.remove(clipRig.children[0])
      }
      activeGeoms.forEach((g) => g.dispose())
      activeMats.forEach((m) => m.dispose())
      activeGeoms = []
      activeMats = []

      const halfH = ch / 2
      const halfW = cw / 2
      const slotCenterY = halfH - 20

      // Double-loop organic smoked-PVC clip: lower loop threads into card punch-slot,
      // upper eyelet loop above the 3D snap button holds the matte-black lanyard!
      const pinchY = halfH + 30
      const archTopY = halfH + 58
      eyeletLocalY = pinchY + (archTopY - pinchY) * 0.54

      const clipSpec: BadgeClipSpec = {
        style: "rail",
        slotY: slotCenterY - 1,
        bezelTopY: halfH + 4,
        pinchY,
        archTopY,
        strapWidth: 32,
        strapThickness: 4.2,
        lowerBowZ: 12,
        upperBowZ: 10.5,
        studRadius: 7.2,
      }

      const { group, geometries, ownMaterials } = createBadgeClipGroup(clipSpec)
      clipRig.add(group)
      activeGeoms.push(...geometries)
      activeMats.push(...ownMaterials)

      // Invisible depth-only occluder matching the HTML card + real punch-slot cutout hole
      const occShape = new THREE.Shape()
      occShape.moveTo(-halfW, -halfH)
      occShape.lineTo(halfW, -halfH)
      occShape.lineTo(halfW, halfH)
      occShape.lineTo(-halfW, halfH)
      occShape.closePath()

      const slotHole = new THREE.Path()
      slotHole.absarc(-26, slotCenterY, 5, Math.PI / 2, (Math.PI * 3) / 2, false)
      slotHole.lineTo(26, slotCenterY - 5)
      slotHole.absarc(26, slotCenterY, 5, -Math.PI / 2, Math.PI / 2, false)
      slotHole.lineTo(-26, slotCenterY + 5)
      occShape.holes.push(slotHole)

      const occGeom = new THREE.ShapeGeometry(occShape, 12)
      const occMat = new THREE.MeshBasicMaterial({
        colorWrite: false,
        depthWrite: true,
        side: THREE.DoubleSide,
      })
      const occluder = new THREE.Mesh(occGeom, occMat)
      occluder.position.z = -2.5
      occluder.renderOrder = 0
      clipRig.add(occluder)

      activeGeoms.push(occGeom)
      activeMats.push(occMat)
    }

    const syncLayout = () => {
      const w = clipHost.clientWidth
      const h = clipHost.clientHeight
      if (!w || !h) return
      stageH = h
      camera.fov = (2 * Math.atan(h / (2 * PERSPECTIVE_PX)) * 180) / Math.PI
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)

      const cw = cardEl.offsetWidth || 276
      const ch = cardEl.offsetHeight || 396
      cardCenterY = cardEl.offsetTop + ch / 2
      if (cw !== lastCardW || ch !== lastCardH) {
        lastCardW = cw
        lastCardH = ch
        rebuildClipForCardSize(cw, ch)
      }
    }
    syncLayout()
    const ro = new ResizeObserver(syncLayout)
    ro.observe(stageEl)

    // Pre-allocated vectors for lanyard eyelet attachment tracking
    const leftAnchor = new THREE.Vector3()
    const rightAnchor = new THREE.Vector3()
    const eyeletLocal = new THREE.Vector3()
    const eyeletWorld = new THREE.Vector3()
    const eyeletAxisX = new THREE.Vector3()

    let raf = 0
    let isVisible = true
    let last = performance.now()
    let lastGx = -1
    let lastGy = -1
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches

    const POS_STIFF = 92
    const POS_DAMP = 7.6
    const ROT_STIFF = 108
    const ROT_DAMP = 9.0

    const tick = (now: number) => {
      if (!isVisible) {
        raf = 0
        return
      }
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const p = phys.current

      if (!reduced) p.phase += dt

      let targetX = p.tx
      let targetY = p.ty
      let targetRx = p.trx
      let targetRy = p.flipBaseY + p.hoverOffsetY
      let targetRz = p.trz

      if (!p.isDragging) {
        targetX = 0
        targetY = reduced ? 0 : Math.sin(p.phase * 1.25) * 4.5
        if (!p.hovering) {
          targetRx = 3 + Math.sin(p.phase * 1.05) * 3.0
          targetRy = p.flipBaseY - 8 + Math.cos(p.phase * 0.8) * 6.5
          targetRz = Math.sin(p.phase * 0.85) * 2.0
        }
      } else {
        // Expressive physical tilt & pendulum swing as you pull the pass around!
        targetRz = Math.max(-32, Math.min(32, -p.x * 0.25 - p.vx * 0.015))
        targetRy = p.flipBaseY + Math.max(-38, Math.min(38, p.x * 0.26 + p.vx * 0.02))
        targetRx = Math.max(-28, Math.min(28, -p.y * 0.24 - p.vy * 0.015))
      }

      // 2D spring-pendulum integration
      const posStiff = p.isDragging ? 225 : POS_STIFF
      const posDamp = p.isDragging ? 20 : POS_DAMP
      p.vx += ((targetX - p.x) * posStiff - p.vx * posDamp) * dt
      p.vy += ((targetY - p.y) * posStiff - p.vy * posDamp) * dt
      p.x += p.vx * dt
      p.y += p.vy * dt

      // Couple horizontal pendulum rebound into natural Z-swing when released!
      const pendulumRz = p.isDragging
        ? targetRz
        : targetRz + Math.max(-28, Math.min(28, -p.x * 0.24 - p.vx * 0.028))

      p.vrx += ((targetRx - p.rx) * ROT_STIFF - p.vrx * ROT_DAMP) * dt
      p.vry += ((targetRy - p.ry) * ROT_STIFF - p.vry * ROT_DAMP) * dt
      p.vrz += ((pendulumRz - p.rz) * 82 - p.vrz * 6.5) * dt
      p.rx += p.vrx * dt
      p.ry += p.vry * dt
      p.rz += p.vrz * dt

      // 1. Apply transform to Razor-Sharp Native HD HTML Card
      cardEl.style.transform = `translate3d(${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px, 0px) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) rotateZ(${p.rz.toFixed(2)}deg)`

      // 2. Sync 3D Smoked-PVC Clip Rig 1:1 with the HTML card
      clipRig.position.set(p.x, stageH / 2 - cardCenterY - p.y, 0)
      clipRig.rotation.set(-p.rx * DEG2RAD, p.ry * DEG2RAD, -p.rz * DEG2RAD)

      // 3. Compute exact real-time 3D world position & orientation of the clip's upper eyelet hole!
      eyeletLocal.set(0, eyeletLocalY, 0)
      eyeletWorld.copy(eyeletLocal).applyEuler(clipRig.rotation).add(clipRig.position)
      eyeletAxisX.set(1, 0, 0).applyEuler(clipRig.rotation).normalize()

      const topY = stageH / 2 + 24
      leftAnchor.set(-76, topY, -5)
      rightAnchor.set(76, topY, -5)
      const restEyeY = stageH / 2 - cardCenterY + eyeletLocalY
      const restArmLen = Math.hypot(76 - 16, topY - restEyeY) + 12
      const bowX = Math.max(-34, Math.min(34, -p.vx * 0.038))

      lanyard.update(leftAnchor, rightAnchor, eyeletWorld, eyeletAxisX, restArmLen, bowX)

      // Subtle Axi Moris iridescent sheen (soft & tasteful)
      const angleNorm = ((p.ry % 360) + 360) % 360
      const angleEnergy = Math.abs(Math.sin((angleNorm * Math.PI) / 180))
      if (holoSheenRef.current) {
        const shift = (p.ry * 1.4 - p.rx * 1.8).toFixed(1)
        const op = Math.min(0.34, 0.09 + angleEnergy * 0.18 + (p.hovering ? 0.08 : 0))
        holoSheenRef.current.style.opacity = op.toFixed(3)
        holoSheenRef.current.style.backgroundPosition = `${50 + Number(shift) * 0.4}% 50%`
      }

      if (specSheenRef.current) {
        specSheenRef.current.style.opacity = p.hovering || p.isDragging ? "0.3" : "0.14"
        if (p.gx !== lastGx || p.gy !== lastGy) {
          lastGx = p.gx
          lastGy = p.gy
          specSheenRef.current.style.background = `radial-gradient(circle at ${p.gx}% ${p.gy}%, rgba(255,255,255,0.44) 0%, rgba(255,255,255,0.08) 28%, rgba(255,255,255,0) 62%)`
        }
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(tick)
    }

    const io = new IntersectionObserver(
      (entries) => {
        const nextVis = entries[entries.length - 1]?.isIntersecting ?? true
        if (nextVis && !isVisible) {
          isVisible = true
          last = performance.now()
          if (!raf) raf = requestAnimationFrame(tick)
        } else if (!nextVis) {
          isVisible = false
          if (raf) {
            cancelAnimationFrame(raf)
            raf = 0
          }
        }
      },
      { rootMargin: "120px" },
    )
    io.observe(stageEl)

    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      disposeStudio()
      lanyard.dispose()
      activeGeoms.forEach((g) => g.dispose())
      activeMats.forEach((m) => m.dispose())
      renderer.dispose()
      if (renderer.domElement.parentNode === clipHost) {
        clipHost.removeChild(renderer.domElement)
      }
    }
  }, [])

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = containerRef.current
    const p = phys.current
    if (el) {
      const r = el.getBoundingClientRect()
      const nx = (e.clientX - r.left) / r.width
      const ny = (e.clientY - r.top) / r.height
      p.gx = Math.round(nx * 100)
      p.gy = Math.round(ny * 100)
      if (!p.isDragging) {
        p.hovering = true
        p.hoverOffsetY = (nx - 0.5) * 32
        p.trx = (0.5 - ny) * 22
        p.trz = (nx - 0.5) * 5.5
      }
    }

    if (!p.isDragging) return
    const dx = e.clientX - p.dragStartX
    const dy = e.clientY - p.dragStartY
    p.didDragDist = Math.max(p.didDragDist, Math.hypot(dx, dy))
    // Generous tactile pull radius so the lanyard stretches & swings organically!
    p.tx = Math.max(-115, Math.min(115, p.dragOriginX + dx * 0.78))
    p.ty = Math.max(-68, Math.min(76, p.dragOriginY + dy * 0.7))
  }

  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = phys.current
    p.isDragging = true
    p.dragStartX = e.clientX
    p.dragStartY = e.clientY
    p.dragOriginX = p.x
    p.dragOriginY = p.y
    p.didDragDist = 0
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const finishCardDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    const p = phys.current
    if (!p.isDragging) return
    p.isDragging = false
    setDragging(false)
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId)
        }
      } catch {
        // ignore
      }
    }

    if (p.didDragDist < 8) {
      toggleFlip()
    }
  }

  const handleStageLeave = () => {
    phys.current.hovering = false
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStageLeave}
      className="relative flex h-full min-h-[560px] w-full flex-col items-center justify-between overflow-hidden rounded-[24px] border border-white/[0.06] bg-gradient-to-b from-[#101010] to-[#020202] px-6 pt-0 pb-6 select-none lg:min-h-0"
    >
      {/* Signature Axi Moris emerald-to-cobalt ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-16 h-[290px] w-[140%] opacity-85 blur-[86px]"
        style={{
          background:
            "linear-gradient(90deg, #3ade42 0%, rgba(16, 130, 118, 0.78) 46%, #053c73 100%)",
        }}
      />

      {/* Subtle dark dot-grid matrix */}
      <div
        aria-hidden="true"
        className="pass-dot-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_88%)]"
      />

      {/* Center Stage: Razor-Sharp HD HTML Digital Pass + 3D Pullable Lanyard & Smoked-PVC Eyelet Clip */}
      <div
        ref={stageRef}
        className="relative z-10 flex w-full flex-1 items-center justify-center pt-[108px] pb-2"
        style={{ perspective: `${PERSPECTIVE_PX}px` }}
      >
        {/* Single Transparent Three.js Overlay rendering the 3D PVC Clip + 3D Lanyard threaded through its eyelet */}
        <div
          ref={clipHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
        />

        <div
          ref={cardWrapRef}
          role="button"
          tabIndex={0}
          aria-label="Interactive 3D Digital Pass — grab and pull to swing lanyard, or tap to flip"
          onPointerDown={handleCardPointerDown}
          onPointerUp={finishCardDrag}
          onPointerCancel={finishCardDrag}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault()
              toggleFlip()
            }
          }}
          className={`relative z-10 h-[392px] w-[272px] outline-none xl:h-[420px] xl:w-[292px] ${
            dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          style={{
            transformStyle: "preserve-3d",
            willChange: "transform",
            touchAction: "none",
          }}
        >
          {/* Extruded 3D Smoked-PVC Sleeve Edge Thickness Layers */}
          {[-0.8, -1.6, -2.4, -3.2, -4.0, -4.8].map((z) => (
            <div
              key={z}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[26px] border border-white/18 bg-[#12161a]/88"
              style={{ transform: `translateZ(${z}px)` }}
            />
          ))}

          {/* ================= FRONT FACE (RAZOR-SHARP NATIVE HD HTML CARD) ================= */}
          <div
            className="absolute inset-0 rounded-[26px] border border-white/24 bg-[#171c20]/78 p-[14px] shadow-[0_36px_80px_-14px_rgba(0,0,0,0.92),inset_0_1.5px_1.5px_rgba(255,255,255,0.34),inset_0_-1px_2px_rgba(0,0,0,0.65)]"
            style={{
              transform: "translateZ(0px)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            {/* Deep Horizontal Punch-Slot wider than the 32px 3D PVC strap */}
            <div className="mx-auto mb-3 h-[10px] w-[62px] rounded-full border border-white/22 bg-[#040507] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]" />

            {/* Inner Printed Pass Card with Real Portrait */}
            <div className="relative flex h-[calc(100%-22px)] w-full flex-col justify-between overflow-hidden rounded-[15px] border border-white/16 bg-[#13181d] p-4 shadow-inner">
              {/* Full-bleed crisp portrait photo (framed to showcase head, hands & Ilmu Komputer IPB PDH) */}
              <img
                src="/images/maulana-pass.webp"
                alt={PROFILE.fullName}
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[50%_30%] select-none"
              />

              {/* Subtle cinematic top & bottom vignette so handle & bottom metadata stay razor-sharp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(6,10,14,0.52) 0%, rgba(6,10,14,0.14) 26%, rgba(6,10,14,0) 48%, rgba(6,10,14,0.28) 68%, rgba(6,10,14,0.88) 100%)",
                }}
              />

              {/* Centered Handle Typography matching Axi Moris */}
              <div className="relative z-10 pt-1 text-center">
                <span className="text-[31px] leading-none font-bold tracking-[-0.055em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)]">
                  {activeProfile.handle}
                </span>
              </div>

              {/* Clean Borderless Bottom Metadata (no dark box placeholder) */}
              <div className="relative z-10 mt-auto px-0.5 pb-0.5">
                <p className="truncate text-[13px] leading-tight font-bold tracking-[-0.02em] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)]">
                  {activeProfile.fullName}
                </p>
                <p className="mt-0.5 text-[10.5px] font-medium text-white/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.75)]">
                  Web Dev &amp; AI · IPB CS
                </p>
              </div>
            </div>

            {/* Subtle Iridescent Rainbow Clear-PVC Foil Sheen */}
            <div
              ref={holoSheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[26px] mix-blend-color-dodge transition-opacity duration-200"
              style={{
                background:
                  "linear-gradient(118deg, transparent 18%, rgba(56,189,248,0.18) 34%, rgba(244,114,182,0.16) 47%, rgba(250,204,21,0.13) 59%, rgba(74,222,128,0.16) 72%, transparent 86%)",
                backgroundSize: "220% 220%",
              }}
            />

            {/* Dynamic Specular Studio Highlight */}
            <div
              ref={specSheenRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[26px] mix-blend-screen transition-opacity duration-300"
            />
          </div>

          {/* ================= BACK FACE (RAZOR-SHARP NATIVE HD CREDENTIALS) ================= */}
          <div
            className="absolute inset-0 rounded-[26px] border border-white/24 bg-gradient-to-br from-[#1d2125] via-[#121518] to-[#080a0c] p-[14px] shadow-[0_36px_80px_-14px_rgba(0,0,0,0.92),inset_0_1.5px_1.5px_rgba(255,255,255,0.28)]"
            style={{
              transform: "translateZ(-5.2px) rotateY(180deg)",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
            }}
          >
            <div className="mx-auto mb-3 h-[10px] w-[62px] rounded-full border border-white/20 bg-[#040507] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]" />
            <div className="relative flex h-[calc(100%-22px)] flex-col justify-between overflow-hidden rounded-[15px] border border-white/12 bg-[#0d0e10] p-4 text-left">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 h-36 w-36 rounded-full bg-[#3ade42]/18 blur-2xl"
              />

              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-[#3ade42] uppercase">
                    ACCESS PASS
                  </span>
                  <span className="font-mono text-[10px] text-white/45">
                    {activeProfile.education.institution}
                  </span>
                </div>
                <p className="mt-2.5 text-[20px] leading-tight font-bold tracking-[-0.04em] text-white">
                  {activeProfile.fullName}
                </p>
                <p className="mt-1 text-[11.5px] text-white/55">{activeProfile.education.degree}</p>
              </div>

              <div className="space-y-3 border-y border-white/10 py-3.5 font-mono text-[10.5px]">
                <div className="grid grid-cols-4 gap-2">
                  {PASS_LOGOS.map((tech) => (
                    <div key={tech} className="flex justify-center">
                      <TechLogoBadge name={tech} size="xs" showTooltip={false} />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between pt-0.5">
                  <span className="text-white/40">CERTS</span>
                  <span className="text-white/90">DBS Foundation</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">BASE</span>
                  <span className="text-white/90">Bogor, Indonesia</span>
                </div>
              </div>

              <div>
                <div className="flex h-8 items-end gap-[2.5px] opacity-75" aria-hidden="true">
                  {[
                    3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 3,
                  ].map((w, idx) => (
                    <span
                      key={idx}
                      className="h-full bg-white/80"
                      style={{ width: `${w * 2}px` }}
                    />
                  ))}
                </div>
                <p className="mt-1.5 font-mono text-[9.5px] tracking-[0.22em] text-white/45 uppercase">
                  GITHUB.COM/M4ULANAASH
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exact 1:1 Axi Moris Horizontal Bottom Bar ("Digital Pass" + Pill Buttons) */}
      <div className="relative z-30 flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 pt-1">
        <div className="text-left">
          <p className="text-[16px] leading-[1.2] font-bold tracking-[-0.02em] text-white">
            Digital Pass
          </p>
          <p className="mt-0.5 text-[12.5px] leading-[1.2] text-white/45">
            {flipped ? "Back credentials" : "Pull to swing · tap to flip"}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={toggleFlip}
            className="h-[42px] cursor-pointer rounded-full bg-white/10 px-4 text-[13.5px] font-bold text-white transition-colors hover:bg-white/18 active:scale-[0.98]"
          >
            {flipped ? "Front" : "Flip"}
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            className="h-[42px] cursor-pointer rounded-full border border-white/14 bg-transparent px-4 text-[13.5px] font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            Detail Profile
          </button>
          <Link
            href="/gallery"
            className="inline-flex h-[42px] items-center gap-1.5 rounded-full border border-white/14 bg-transparent px-4 text-[13.5px] font-bold text-white/80 transition-colors hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Gallery</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
