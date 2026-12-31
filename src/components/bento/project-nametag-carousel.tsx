"use client"

import * as React from "react"
import * as THREE from "three"
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react"
import {
  EXPERIENCES,
  PROJECTS,
  type ExperienceItem,
  type ProjectItem,
} from "@/data/portfolio"
import {
  createBadgeClipGroup,
  createDynamicLanyardMesh,
  createSmokedPvcMaterial,
  createSnapStudMaterial,
  setupAxiStudioLighting,
  type BadgeClipSpec,
  type DynamicLanyardController,
} from "./three-badge-clip"
import { TechLogoBadge } from "./tech-logo"

interface RackItem {
  id: string
  kind: "project" | "experience"
  badge: string
  title: string
  subtitle: string
  image: string
  techs?: string[]
  roleLine?: string
  project?: ProjectItem
  experience?: ExperienceItem
}

function buildRackItems(projects: ProjectItem[], experiences: ExperienceItem[]): RackItem[] {
  return [
    ...projects.map((project): RackItem => ({
      id: project.id,
      kind: "project",
      badge: project.liveUrl ? "Live Production" : "Open Source",
      title: project.title,
      subtitle: project.subtitle,
      image: project.image,
      techs: project.stack.slice(0, 5),
      project,
    })),
    ...experiences.map((experience): RackItem => ({
      id: experience.id,
      kind: "experience",
      badge: experience.tag,
      title: experience.shortTitle,
      subtitle: `${experience.role} · ${experience.period}`,
      image: experience.logo,
      roleLine: `${experience.role} · ${experience.period}`,
      experience,
    })),
  ]
}

interface ProjectNametagCarouselProps {
  projects?: ProjectItem[]
  experiences?: ExperienceItem[]
  onSelectProject: (project: ProjectItem) => void
  onSelectExperience: (experience: ExperienceItem) => void
}

interface CardPhysics {
  x: number
  y: number
  vx: number
  vy: number
  rx: number
  ry: number
  rz: number
  vrx: number
  vry: number
  vrz: number
  tx: number
  ty: number
  dragging: boolean
}

function mod(n: number, m: number) {
  return ((n % m) + m) % m
}

const DEG2RAD = Math.PI / 180
const PERSPECTIVE_PX = 1300
const RAIL_CENTER_Y = 125 // rail top-[116px] + h-[18px]/2
const CARD_TOP_Y = 232
const CARD_W = 272
const CARD_H = 392
const CARD_CENTER_Y = CARD_TOP_Y + CARD_H / 2 // 428px

export function ProjectNametagCarousel({
  projects = PROJECTS,
  experiences = EXPERIENCES,
  onSelectProject,
  onSelectExperience,
}: ProjectNametagCarouselProps) {
  const rackItems = React.useMemo(
    () => buildRackItems(projects, experiences),
    [projects, experiences],
  )
  const stageRef = React.useRef<HTMLDivElement | null>(null)
  const clipCanvasHostRef = React.useRef<HTMLDivElement | null>(null)
  const unitRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const holoRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const specRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const hoverStateRef = React.useRef<{ idx: number; gx: number; gy: number }>({
    idx: -1,
    gx: 35,
    gy: 28,
  })

  const [activeIndex, setActiveIndex] = React.useState(0)
  const [draggingRailUI, setDraggingRailUI] = React.useState(false)
  const [grabbedCardIdx, setGrabbedCardIdx] = React.useState<number | null>(null)

  const count = Math.max(1, rackItems.length)
  const SPACING = 368
  const LOOP_WIDTH = count * SPACING

  const railPhys = React.useRef({
    scrollPx: 0,
    targetPx: 0,
    velPx: 0,
    isDraggingRail: false,
    hasPointerCapture: false,
    activePointerId: -1,
    dragStartX: 0,
    dragStartTarget: 0,
    didDragDistance: 0,
    activeIdx: 0,
  })

  const cardsPhys = React.useRef<CardPhysics[]>(
    rackItems.map(() => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rx: 0,
      ry: 0,
      rz: 0,
      vrx: 0,
      vry: 0,
      vrz: 0,
      tx: 0,
      ty: 0,
      dragging: false,
    })),
  )

  if (cardsPhys.current.length !== rackItems.length) {
    cardsPhys.current = rackItems.map(
      (_, idx) =>
        cardsPhys.current[idx] ?? {
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          rx: 0,
          ry: 0,
          rz: 0,
          vrx: 0,
          vry: 0,
          vrz: 0,
          tx: 0,
          ty: 0,
          dragging: false,
        },
    )
  }

  const cardDragRef = React.useRef({
    idx: -1,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    didDragDist: 0,
  })

  const scrollToIndex = React.useCallback(
    (idx: number) => {
      const p = railPhys.current
      const currentSlot = Math.round(-p.targetPx / SPACING)
      const currentMod = mod(currentSlot, count)
      let deltaSlots = idx - currentMod
      if (deltaSlots > count / 2) deltaSlots -= count
      if (deltaSlots < -count / 2) deltaSlots += count
      p.targetPx = -(currentSlot + deltaSlots) * SPACING
      const wrapped = mod(idx, count)
      p.activeIdx = wrapped
      setActiveIndex(wrapped)
    },
    [count, SPACING],
  )

  const handleStep = React.useCallback(
    (delta: number) => {
      const p = railPhys.current
      const nextSlot = Math.round(-p.targetPx / SPACING) + delta
      p.targetPx = -nextSlot * SPACING
      const wrapped = mod(nextSlot, count)
      p.activeIdx = wrapped
      setActiveIndex(wrapped)
    },
    [count, SPACING],
  )

  // Horizontal wheel / trackpad infinite scroll
  React.useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) {
        e.preventDefault()
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
        railPhys.current.targetPx -= delta * 1.15
        const nearest = mod(Math.round(-railPhys.current.targetPx / SPACING), count)
        if (nearest !== railPhys.current.activeIdx) {
          railPhys.current.activeIdx = nearest
          setActiveIndex(nearest)
        }
      }
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [count, SPACING])

  // 60fps Infinite Rail + Pullable Pendulum Physics + Synced 3D PVC Clips & Matte-Black 3D V-Lanyards
  React.useEffect(() => {
    const host = clipCanvasHostRef.current
    const stageEl = stageRef.current
    if (!host || !stageEl) return

    // Single transparent Three.js scene locked 1:1 to CSS pixels at z=0 with perspective=1300px!
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(26, 1, 10, 4000)
    camera.position.set(0, 0, PERSPECTIVE_PX)

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    renderer.domElement.style.display = "block"
    host.appendChild(renderer.domElement)

    const disposeStudio = setupAxiStudioLighting(renderer, scene)
    const sharedStrapMat = createSmokedPvcMaterial(0.82)
    const sharedStudMat = createSnapStudMaterial()

    // Local card coordinates (card center = 0, card top = +198, slot center = +178)
    const halfW = CARD_W / 2
    const halfH = CARD_H / 2
    const slotCenterY = halfH - 20 // +178
    const pinchY = halfH + 30 // +228
    const archTopY = halfH + 58 // +256
    const eyeletLocalY = pinchY + (archTopY - pinchY) * 0.54 // +243.12

    const projClipSpec: BadgeClipSpec = {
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

    // Invisible depth-only occluder matching the HTML card bezel (with real punch-slot cutout!)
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

    // Invisible horizontal stainless-steel bar depth-occluder cylinder (radius=9px matching h-[18px] rail!)
    // so the back curve of each matte-black lanyard wraps genuinely BEHIND the chrome rail!
    const railOccGeom = new THREE.CylinderGeometry(9, 9, 4400, 20)
    railOccGeom.rotateZ(Math.PI / 2)
    const railOccMesh = new THREE.Mesh(railOccGeom, occMat)
    railOccMesh.renderOrder = 0
    scene.add(railOccMesh)

    const clipGroups: THREE.Group[] = []
    const lanyards: DynamicLanyardController[] = []
    const clipGeomsToDispose: THREE.BufferGeometry[] = [occGeom, railOccGeom]

    for (let i = 0; i < count; i++) {
      const { group, geometries } = createBadgeClipGroup(
        projClipSpec,
        sharedStrapMat,
        sharedStudMat,
      )
      const occluder = new THREE.Mesh(occGeom, occMat)
      occluder.position.z = -2.5
      occluder.renderOrder = 0
      group.add(occluder)

      scene.add(group)
      clipGroups.push(group)
      clipGeomsToDispose.push(...geometries)

      // Smooth matte-black 3D V-lanyard physically WRAPPED OVER & BEHIND the chrome bar and threaded into the PVC eyelet!
      const lan = createDynamicLanyardMesh({ railWrap: true, barRadius: 9 })
      scene.add(lan.mesh)
      lanyards.push(lan)
    }

    let stageH = stageEl.clientHeight || 660
    const syncCamera = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      stageH = h
      camera.fov = (2 * Math.atan(h / (2 * PERSPECTIVE_PX)) * 180) / Math.PI
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    syncCamera()
    const ro = new ResizeObserver(syncCamera)
    ro.observe(host)

    // Pre-allocated scratch vectors for zero-GC 60fps lanyard updates
    const leftAnchor = new THREE.Vector3()
    const rightAnchor = new THREE.Vector3()
    const eyeletWorld = new THREE.Vector3()
    const eyeletAxisX = new THREE.Vector3()

    let raf = 0
    let isVisible = true
    let last = performance.now()
    const lastSpecKey = new Array<number>(count).fill(-1)
    const RAIL_STIFFNESS = 68
    const RAIL_DAMPING = 13.5
    const CARD_POS_STIFF = 95
    const CARD_POS_DAMP = 7.8
    const CARD_ROT_STIFF = 108
    const CARD_ROT_DAMP = 8.8

    const tick = (now: number) => {
      if (!isVisible) {
        raf = 0
        return
      }
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      const rp = railPhys.current

      const prevRailVel = rp.velPx
      if (rp.isDraggingRail) {
        const nextPx = rp.scrollPx + (rp.targetPx - rp.scrollPx) * Math.min(1, dt * 22)
        rp.velPx = (nextPx - rp.scrollPx) / Math.max(0.004, dt)
        rp.scrollPx = nextPx
      } else {
        const force = (rp.targetPx - rp.scrollPx) * RAIL_STIFFNESS - rp.velPx * RAIL_DAMPING
        rp.velPx += force * dt
        rp.scrollPx += rp.velPx * dt
      }

      const railAccel = (rp.velPx - prevRailVel) / Math.max(0.004, dt)
      const inertiaImpulseX = Math.max(-900, Math.min(900, -railAccel * 0.22))

      const halfLoop = LOOP_WIDTH / 2
      const cards = cardsPhys.current
      const railCenterThreeY = stageH / 2 - RAIL_CENTER_Y
      const cardCenterThreeY = stageH / 2 - CARD_CENTER_Y
      railOccMesh.position.set(0, railCenterThreeY, 0)

      for (let i = 0; i < count; i++) {
        const unitEl = unitRefs.current[i]
        const cardEl = cardRefs.current[i]
        const clipGrp = clipGroups[i]
        const lan = lanyards[i]
        const c = cards[i]
        if (!unitEl || !cardEl || !clipGrp || !lan) continue

        let worldX = i * SPACING + rp.scrollPx
        worldX = ((((worldX + halfLoop) % LOOP_WIDTH) + LOOP_WIDTH) % LOOP_WIDTH) - halfLoop

        const distNorm = Math.min(1, Math.abs(worldX) / (SPACING * 1.45))
        const focus = 1 - distNorm
        const baseScale = 0.94 + focus * 0.06

        unitEl.style.transform = `translate3d(${worldX.toFixed(2)}px, 0px, 0px)`
        unitEl.style.zIndex = c.dragging ? "80" : String(Math.round(focus * 30) + 10)

        // Grab-and-pull 2D spring-pendulum physics (matching Profile DigitalPass3D!)
        const targetX = c.dragging ? c.tx : 0
        const targetY = c.dragging ? c.ty : 0
        const stiff = c.dragging ? 230 : CARD_POS_STIFF
        const damp = c.dragging ? 20 : CARD_POS_DAMP

        const fx = (targetX - c.x) * stiff - c.vx * damp + (c.dragging ? 0 : inertiaImpulseX)
        const fy = (targetY - c.y) * stiff - c.vy * damp
        c.vx += fx * dt
        c.vy += fy * dt
        c.x += c.vx * dt
        c.y += c.vy * dt

        // Expressive 3D swing, twist & pitch when grabbed or swinging on the rail
        const targetRz = Math.max(-32, Math.min(32, -c.x * 0.25 - c.vx * 0.024))
        const targetRy = Math.max(-36, Math.min(36, c.x * 0.24 + c.vx * 0.02))
        const targetRx = Math.max(-28, Math.min(28, -c.y * 0.24 - c.vy * 0.016))

        c.vrx += ((targetRx - c.rx) * CARD_ROT_STIFF - c.vrx * CARD_ROT_DAMP) * dt
        c.vry += ((targetRy - c.ry) * CARD_ROT_STIFF - c.vry * CARD_ROT_DAMP) * dt
        c.vrz += ((targetRz - c.rz) * 82 - c.vrz * 6.6) * dt
        c.rx += c.vrx * dt
        c.ry += c.vry * dt
        c.rz += c.vrz * dt

        const activeScale = c.dragging ? Math.max(baseScale, 1.02) : baseScale
        cardEl.style.transform = `translate3d(${c.x.toFixed(2)}px, ${c.y.toFixed(2)}px, 0px) scale(${activeScale.toFixed(3)}) rotateX(${c.rx.toFixed(2)}deg) rotateY(${c.ry.toFixed(2)}deg) rotateZ(${c.rz.toFixed(2)}deg)`

        // Dynamic Axi Moris iridescent rainbow clear-PVC sheen + specular gloss (1:1 Profile DigitalPass3D!)
        const holoEl = holoRefs.current[i]
        const specEl = specRefs.current[i]
        const hov = hoverStateRef.current
        const isHovered = hov.idx === i
        if (holoEl) {
          const swingEnergy = Math.min(1, (Math.abs(c.ry) + Math.abs(c.rz)) / 28)
          const posShift = worldX * 0.08 + c.ry * 1.4 - c.rx * 1.8
          const op = Math.min(
            0.34,
            0.09 + focus * 0.07 + swingEnergy * 0.14 + (isHovered || c.dragging ? 0.08 : 0),
          )
          holoEl.style.opacity = op.toFixed(3)
          holoEl.style.backgroundPosition = `${(50 + posShift * 0.45).toFixed(1)}% 50%`
        }
        if (specEl) {
          const gx = Math.round(isHovered ? hov.gx : 35 + Math.max(-20, Math.min(20, worldX * 0.04)))
          const gy = Math.round(isHovered ? hov.gy : 24)
          specEl.style.opacity = isHovered || c.dragging ? "0.28" : "0.12"
          const key = gx * 1000 + gy
          if (lastSpecKey[i] !== key) {
            lastSpecKey[i] = key
            specEl.style.background = `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 28%, rgba(255,255,255,0) 62%)`
          }
        }

        // 1. Sync 3D Smoked-PVC Clip Rig 1:1 with the HTML card center & 3D angles
        clipGrp.position.set(worldX + c.x, cardCenterThreeY - c.y, 0)
        clipGrp.scale.setScalar(activeScale)
        clipGrp.rotation.set(-c.rx * DEG2RAD, c.ry * DEG2RAD, -c.rz * DEG2RAD)

        // 2. Compute exact real-time 3D world position of the clip's upper eyelet hole & update 3D V-lanyard!
        eyeletWorld
          .set(0, eyeletLocalY * activeScale, 0)
          .applyEuler(clipGrp.rotation)
          .add(clipGrp.position)
        eyeletAxisX.set(1, 0, 0).applyEuler(clipGrp.rotation).normalize()

        const anchorSpread = 48 * activeScale
        leftAnchor.set(worldX - anchorSpread, railCenterThreeY, 0)
        rightAnchor.set(worldX + anchorSpread, railCenterThreeY, 0)

        const restEyeY = cardCenterThreeY + eyeletLocalY * activeScale
        const restArmLen = Math.hypot(anchorSpread - 18, railCenterThreeY - 4 - restEyeY) + 5
        const bowX = Math.max(-32, Math.min(32, -c.vx * 0.036))

        lan.update(leftAnchor, rightAnchor, eyeletWorld, eyeletAxisX, restArmLen, bowX)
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
      lanyards.forEach((l) => l.dispose())
      clipGeomsToDispose.forEach((g) => g.dispose())
      occMat.dispose()
      sharedStrapMat.dispose()
      sharedStudMat.dispose()
      renderer.dispose()
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement)
      }
    }
  }, [count, LOOP_WIDTH, SPACING])

  // ===== INDIVIDUAL NAMECARD GRAB & PULL HANDLERS =====
  const handleCardPointerDown = (e: React.PointerEvent<HTMLDivElement>, idx: number) => {
    e.stopPropagation()
    const c = cardsPhys.current[idx]
    const cd = cardDragRef.current
    cd.idx = idx
    cd.pointerId = e.pointerId
    cd.startX = e.clientX
    cd.startY = e.clientY
    cd.originX = c.x
    cd.originY = c.y
    cd.didDragDist = 0
    c.dragging = true
    c.tx = c.x
    c.ty = c.y
    setGrabbedCardIdx(idx)
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {
      // ignore
    }
  }

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>, idx: number) => {
    const r = e.currentTarget.getBoundingClientRect()
    hoverStateRef.current.idx = idx
    hoverStateRef.current.gx = Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100)
    hoverStateRef.current.gy = Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100)

    const cd = cardDragRef.current
    if (cd.idx !== idx) return
    e.stopPropagation()
    const dx = e.clientX - cd.startX
    const dy = e.clientY - cd.startY
    cd.didDragDist = Math.max(cd.didDragDist, Math.hypot(dx, dy))

    const c = cardsPhys.current[idx]
    // Generous tactile pull radius matching Profile DigitalPass3D!
    c.tx = Math.max(-115, Math.min(115, cd.originX + dx * 0.78))
    c.ty = Math.max(-56, Math.min(68, cd.originY + dy * 0.7))
  }

  const handleCardPointerLeave = (idx: number) => {
    if (hoverStateRef.current.idx === idx) {
      hoverStateRef.current.idx = -1
    }
  }

  const handleCardPointerUp = (
    e: React.PointerEvent<HTMLDivElement>,
    item: RackItem,
    idx: number,
  ) => {
    const cd = cardDragRef.current
    if (cd.idx !== idx) return
    e.stopPropagation()
    const c = cardsPhys.current[idx]
    c.dragging = false
    setGrabbedCardIdx(null)
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // ignore
    }
    const moved = cd.didDragDist
    cd.idx = -1
    cd.pointerId = -1

    if (moved < 8) {
      scrollToIndex(idx)
      if (item.project) onSelectProject(item.project)
      else if (item.experience) onSelectExperience(item.experience)
    }
  }

  // ===== BACKGROUND RAIL DRAG HANDLERS =====
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = railPhys.current
    p.isDraggingRail = true
    p.hasPointerCapture = false
    p.activePointerId = e.pointerId
    p.dragStartX = e.clientX
    p.dragStartTarget = p.targetPx
    p.didDragDistance = 0
  }

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const p = railPhys.current
    if (!p.isDraggingRail) return
    const dx = e.clientX - p.dragStartX
    p.didDragDistance = Math.max(p.didDragDistance, Math.abs(dx))

    if (p.didDragDistance > 6 && !p.hasPointerCapture) {
      p.hasPointerCapture = true
      setDraggingRailUI(true)
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        // ignore
      }
    }

    if (!p.hasPointerCapture) return
    p.targetPx = p.dragStartTarget + dx * 1.05
    const nearest = mod(Math.round(-p.targetPx / SPACING), count)
    if (nearest !== p.activeIdx) {
      p.activeIdx = nearest
      setActiveIndex(nearest)
    }
  }

  const finishStageDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    const p = railPhys.current
    if (!p.isDraggingRail) return
    const wasDragging = p.hasPointerCapture
    p.isDraggingRail = false
    p.hasPointerCapture = false
    setDraggingRailUI(false)

    if (wasDragging) {
      if (e && p.activePointerId >= 0) {
        try {
          if (e.currentTarget.hasPointerCapture(p.activePointerId)) {
            e.currentTarget.releasePointerCapture(p.activePointerId)
          }
        } catch {
          // ignore
        }
      }
      const projected = p.scrollPx + p.velPx * 0.14
      const snappedSlot = Math.round(-projected / SPACING)
      p.targetPx = -snappedSlot * SPACING
      const wrapped = mod(snappedSlot, count)
      p.activeIdx = wrapped
      setActiveIndex(wrapped)
    }
    p.activePointerId = -1
  }

  const activeItem = rackItems[mod(activeIndex, count)] ?? rackItems[0]

  return (
    <section
      id="projects"
      aria-label="Experience & Project"
      className="relative mx-auto mt-3 w-full max-w-[1800px] overflow-hidden rounded-[24px] border border-white/[0.06] bg-gradient-to-b from-[#101010] to-[#020202] pb-6 sm:mt-4 sm:pb-8"
    >
      {/* Signature emerald-to-cobalt ambient wash matching profile hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[290px] w-[88%] -translate-x-1/2 opacity-75 blur-[92px]"
        style={{
          background:
            "linear-gradient(90deg, #3ade42 0%, rgba(16, 130, 118, 0.8) 48%, #053c73 100%)",
        }}
      />

      {/* Subtle dot-grid matrix */}
      <div
        aria-hidden="true"
        className="pass-dot-grid pointer-events-none absolute inset-0 opacity-65 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_88%)]"
      />

      {/* Floating Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-center justify-between gap-4 px-5 pt-7 sm:px-8 sm:pt-8">
        <h2 className="text-[32px] leading-[0.95] font-bold tracking-[-0.05em] text-white sm:text-[42px]">
          Experience &amp; Project
        </h2>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleStep(-1)}
            aria-label="Previous project"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => handleStep(1)}
            aria-label="Next project"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/45 text-white backdrop-blur-md transition-colors hover:bg-white/15"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ================= INFINITE HORIZONTAL CHROME RAIL + 3D LANYARDS & PVC EYELET CLIPS + HD NAMETAGS ================= */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={finishStageDrag}
        onPointerCancel={finishStageDrag}
        onPointerLeave={finishStageDrag}
        className={`relative z-10 h-[660px] w-full overflow-hidden select-none sm:h-[675px] ${
          draggingRailUI ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ perspective: `${PERSPECTIVE_PX}px`, touchAction: "pan-y" }}
      >
        {/* Clean Full-Width Brushed Stainless-Steel Horizontal Rail (z-0 behind 3D V-lanyards!) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[116px] z-0 h-[18px] shadow-[0_14px_28px_rgba(0,0,0,0.88)]"
          style={{
            background:
              "linear-gradient(180deg, #3f3f46 0%, #e4e4e7 28%, #a1a1aa 58%, #27272a 85%, #09090b 100%)",
          }}
        />

        {/* Single Transparent Three.js Overlay rendering ALL 6 3D PVC Clips + 3D Matte-Black V-Lanyards */}
        <div
          ref={clipCanvasHostRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30"
        />

        {/* Soft Edge Vignettes for Infinite Entry/Exit */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-40 w-12 bg-gradient-to-r from-[#0a0a0b] to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-40 w-12 bg-gradient-to-l from-[#0a0a0b] to-transparent sm:w-20"
        />

        {/* Infinite Wrapping HD DOM Nametag Units (z-20) */}
        <div
          className="absolute top-0 left-1/2 z-20 h-full w-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {rackItems.map((item, idx) => (
            <div
              key={item.id}
              ref={(el) => {
                unitRefs.current[idx] = el
              }}
              className="absolute top-0 left-0 h-full w-0"
              style={{ transformStyle: "preserve-3d", willChange: "transform" }}
            >
              {/* === PULLABLE HD AXI MORIS SMOKED-PVC NAMETAG (1:1 IDENTICAL CARD SYSTEM AS PROFILE DIGITAL PASS!) === */}
              <div
                ref={(el) => {
                  cardRefs.current[idx] = el
                }}
                onPointerDown={(e) => handleCardPointerDown(e, idx)}
                onPointerMove={(e) => handleCardPointerMove(e, idx)}
                onPointerLeave={() => handleCardPointerLeave(idx)}
                onPointerUp={(e) => handleCardPointerUp(e, item, idx)}
                onPointerCancel={(e) => handleCardPointerUp(e, item, idx)}
                className={`group absolute left-[-136px] z-20 h-[392px] w-[272px] outline-none ${
                  grabbedCardIdx === idx ? "cursor-grabbing" : "cursor-grab"
                }`}
                style={{
                  top: `${CARD_TOP_Y}px`,
                  transformOrigin: "50% 50%",
                  transformStyle: "preserve-3d",
                  willChange: "transform",
                  touchAction: "none",
                }}
              >
                {/* Exact same 6 Extruded 3D Smoked-PVC Sleeve Edge Thickness Layers as Profile DigitalPass3D */}
                {[-0.8, -1.6, -2.4, -3.2, -4.0, -4.8].map((z) => (
                  <div
                    key={z}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[26px] border border-white/18 bg-[#12161a]/88"
                    style={{ transform: `translateZ(${z}px)` }}
                  />
                ))}

                {/* Exact same Front Smoked-PVC Sleeve as Profile DigitalPass3D */}
                <div className="absolute inset-0 rounded-[26px] border border-white/24 bg-[#171c20]/78 p-[14px] shadow-[0_36px_80px_-14px_rgba(0,0,0,0.92),inset_0_1.5px_1.5px_rgba(255,255,255,0.34),inset_0_-1px_2px_rgba(0,0,0,0.65)] transition-colors duration-200 group-hover:border-white/38">
                  {/* Deep Horizontal Punch-Slot wider than the 32px 3D PVC strap */}
                  <div className="mx-auto mb-3 h-[10px] w-[62px] rounded-full border border-white/22 bg-[#040507] shadow-[inset_0_2px_5px_rgba(0,0,0,0.95)]" />

                  {/* Exact same Inner Printed Pass Card gradient + studio wash as Profile DigitalPass3D */}
                  <div className="relative flex h-[calc(100%-22px)] w-full flex-col justify-between overflow-hidden rounded-[15px] border border-white/16 bg-gradient-to-b from-[#94adb8] via-[#78949f] to-[#1a2226] p-4 shadow-inner">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(circle at 78% 16%, rgba(255,255,255,0.36) 0%, rgba(255,255,255,0) 52%), linear-gradient(180deg, rgba(16,24,28,0.08) 0%, rgba(8,12,16,0.86) 100%)",
                      }}
                    />

                    {/* Centered Crisp White Title matching "m4ulanaash" on Profile DigitalPass3D */}
                    <div className="relative z-10 pt-1 text-center">
                      <h3 className="truncate text-[25px] leading-none font-bold tracking-[-0.05em] text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]">
                        {item.title}
                      </h3>
                    </div>

                    {/* Preview: Live Website Screenshot for Projects, Official Framed Org Logo for Experiences */}
                    {item.kind === "experience" ? (
                      <div className="relative z-10 my-2.5 flex aspect-[3/2] w-full items-center justify-center overflow-hidden rounded-[12px] border border-white/22 bg-white p-4 shadow-[0_16px_30px_rgba(0,0,0,0.45)]">
                        <img
                          src={item.image}
                          alt={item.title}
                          draggable={false}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="relative z-10 my-2.5 overflow-hidden rounded-[12px] border border-white/18 bg-[#0b0e12] shadow-[0_16px_30px_rgba(0,0,0,0.48)]">
                        <img
                          src={item.image}
                          alt={item.title}
                          draggable={false}
                          className="aspect-[3/2] w-full object-cover object-top"
                        />
                      </div>
                    )}

                    {/* Clean Borderless Bottom Metadata (no dark box placeholder) */}
                    <div className="relative z-10 mt-auto px-0.5 pt-1 pb-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11.5px] font-bold tracking-tight text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                          {item.badge}
                        </span>
                        <span className="inline-flex shrink-0 items-center gap-0.5 text-[10.5px] font-semibold text-white/80 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)] transition-colors group-hover:text-white">
                          Info detail
                          <ArrowUpRight className="h-3 w-3" />
                        </span>
                      </div>

                      {item.techs ? (
                        <div className="mt-2.5 flex items-center gap-2.5">
                          {item.techs.map((tech) => (
                            <TechLogoBadge
                              key={tech}
                              name={tech}
                              size="xs"
                              showTooltip={false}
                            />
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1.5 truncate text-[11px] font-medium text-white/75 drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
                          {item.roleLine}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Subtle Iridescent Rainbow Clear-PVC Foil Sheen */}
                  <div
                    ref={(el) => {
                      holoRefs.current[idx] = el
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[26px] mix-blend-color-dodge transition-opacity duration-200"
                    style={{
                      background:
                        "linear-gradient(118deg, transparent 18%, rgba(56,189,248,0.18) 34%, rgba(244,114,182,0.16) 47%, rgba(250,204,21,0.13) 59%, rgba(74,222,128,0.16) 72%, transparent 86%)",
                      backgroundSize: "220% 220%",
                      opacity: 0.14,
                    }}
                  />

                  {/* Dynamic Specular Studio Highlight */}
                  <div
                    ref={(el) => {
                      specRefs.current[idx] = el
                    }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[26px] mix-blend-screen transition-opacity duration-300"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Active Project Indicator & Quick Open */}
      <div className="relative z-30 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] px-5 pt-4 sm:px-8">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {rackItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToIndex(idx)}
                aria-label={`Focus ${item.title}`}
                className={
                  "h-2 cursor-pointer rounded-full transition-all duration-300 " +
                  (idx === activeIndex
                    ? "w-7 bg-white"
                    : "w-2 bg-white/25 hover:bg-white/50")
                }
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeItem.project) onSelectProject(activeItem.project)
              else if (activeItem.experience) onSelectExperience(activeItem.experience)
            }}
            className="cursor-pointer text-left transition-opacity hover:opacity-80"
          >
            <p className="text-[14px] font-bold text-white">{activeItem.title}</p>
            <p className="text-[12px] text-white/50">{activeItem.subtitle}</p>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeItem.project) onSelectProject(activeItem.project)
            else if (activeItem.experience) onSelectExperience(activeItem.experience)
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-[12.5px] font-bold text-white transition-colors hover:bg-white/18"
        >
          Open detail
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </section>
  )
}
