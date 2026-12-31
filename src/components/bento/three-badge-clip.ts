import * as THREE from "three"
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js"

export interface BadgeClipSpec {
  /**
   * "teardrop" = single clean teardrop loop ending in a smooth rounded snap-button tab
   *              (1:1 Axi Moris floating Digital Pass in detail.av1.mp4 — NO empty top hole!)
   * "rail"     = double figure-8 loop whose upper loop hugs snugly around the horizontal chrome rail
   */
  style: "teardrop" | "rail"
  /** Y position of the inside bottom of the horizontal punch-slot */
  slotY: number
  /** Y position of the top edge of the badge sleeve */
  bezelTopY: number
  /** Y position where the front & back leaves pinch together at the snap button */
  pinchY: number
  /** Y position of the smooth rounded top cap / arch crown */
  archTopY: number
  /** Width of the PVC strap along X (narrower than the punch-slot so slot edges peek out!) */
  strapWidth: number
  /** Thickness of the PVC ribbon sheet */
  strapThickness: number
  /** How far forward/back (+/-Z) the lower loop bows around the badge bezel */
  lowerBowZ: number
  /** Only used for "rail": how far (+/-Z) the upper loop opens to hug the chrome bar */
  upperBowZ?: number
  /** Radius of the circular 3D snap-button stud */
  studRadius: number
}

/**
 * Generates a silky-smooth closed 3D ribbon geometry by sweeping a rounded-edge rectangular
 * cross-section along a closed CatmullRomCurve3 in the Y-Z plane.
 * Because the curve lies strictly in Y-Z, the local binormal is always exact +X (zero twist!).
 */
function buildSweptStrapGeometry(spec: BadgeClipSpec): THREE.BufferGeometry {
  const {
    style,
    slotY,
    bezelTopY,
    pinchY,
    archTopY,
    strapWidth,
    strapThickness,
    lowerBowZ,
    upperBowZ = 11,
  } = spec

  const slotExitY = slotY + (bezelTopY - slotY) * 0.34
  const pinchZ = strapThickness * 0.56

  let controlPoints: THREE.Vector3[]

  if (style === "teardrop") {
    // 1:1 Axi Moris Digital Pass clip (detail.av1.mp4):
    // Single smooth teardrop loop threading through the punch-slot, hugging over front & back
    // bezel, meeting flat at the snap button, and ending cleanly in a rounded tab right above
    // the snap button (ZERO empty upper loop sticking out!).
    const taperY = bezelTopY + (pinchY - bezelTopY) * 0.55
    const capShoulderY = pinchY + (archTopY - pinchY) * 0.62
    const capShoulderZ = pinchZ * 0.82

    controlPoints = [
      new THREE.Vector3(0, slotY, 0),
      new THREE.Vector3(0, slotExitY, lowerBowZ * 0.88),
      new THREE.Vector3(0, bezelTopY, lowerBowZ),
      new THREE.Vector3(0, taperY, lowerBowZ * 0.56),
      new THREE.Vector3(0, pinchY, pinchZ),
      new THREE.Vector3(0, capShoulderY, capShoulderZ),
      new THREE.Vector3(0, archTopY, 0),
      new THREE.Vector3(0, capShoulderY, -capShoulderZ),
      new THREE.Vector3(0, pinchY, -pinchZ),
      new THREE.Vector3(0, taperY, -lowerBowZ * 0.56),
      new THREE.Vector3(0, bezelTopY, -lowerBowZ),
      new THREE.Vector3(0, slotExitY, -lowerBowZ * 0.88),
    ]
  } else {
    // Rail-clipped variant for Experience & Project: upper loop hugs tightly around the chrome bar
    const archMidY = pinchY + (archTopY - pinchY) * 0.54
    controlPoints = [
      new THREE.Vector3(0, slotY, 0),
      new THREE.Vector3(0, slotExitY, lowerBowZ * 0.88),
      new THREE.Vector3(0, bezelTopY, lowerBowZ),
      new THREE.Vector3(0, pinchY - (pinchY - bezelTopY) * 0.24, pinchZ * 1.35),
      new THREE.Vector3(0, pinchY, pinchZ),
      new THREE.Vector3(0, archMidY, upperBowZ),
      new THREE.Vector3(0, archTopY, 0),
      new THREE.Vector3(0, archMidY, -upperBowZ),
      new THREE.Vector3(0, pinchY, -pinchZ),
      new THREE.Vector3(0, pinchY - (pinchY - bezelTopY) * 0.24, -pinchZ * 1.35),
      new THREE.Vector3(0, bezelTopY, -lowerBowZ),
      new THREE.Vector3(0, slotExitY, -lowerBowZ * 0.88),
    ]
  }

  const curve = new THREE.CatmullRomCurve3(controlPoints, true, "centripetal", 0.5)

  const PROFILE_SEGS = 16
  const halfT = strapThickness * 0.5
  const cornerR = halfT * 0.92
  const RING_COUNT = 84

  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  const sideAxis = new THREE.Vector3(1, 0, 0)
  const normal = new THREE.Vector3()

  for (let i = 0; i <= RING_COUNT; i++) {
    const u = i / RING_COUNT
    const pt = curve.getPointAt(u % 1)
    const tan = curve.getTangentAt(u % 1).normalize()
    normal.crossVectors(sideAxis, tan).normalize()

    // Smooth organic width contour: rounded tab top narrowing subtly toward the punch-slot
    const heightRatio = THREE.MathUtils.clamp(
      (pt.y - slotY) / Math.max(0.001, archTopY - slotY),
      0,
      1,
    )
    let widthScale = 0.45 + 0.055 * Math.sin(heightRatio * Math.PI * 0.85)
    // Round the top corners of the teardrop tab cleanly around the snap button
    if (style === "teardrop" && heightRatio > 0.82) {
      const capT = (heightRatio - 0.82) / 0.18
      widthScale *= Math.sqrt(Math.max(0.28, 1 - capT * capT * 0.55))
    }

    const localHalfW = strapWidth * widthScale
    const flatHalfW = Math.max(0.01, localHalfW - cornerR)

    for (let j = 0; j <= PROFILE_SEGS; j++) {
      const idxJ = j % PROFILE_SEGS
      const theta = (idxJ / PROFILE_SEGS) * Math.PI * 2
      const c = Math.cos(theta)
      const s = Math.sin(theta)
      const x = (c >= 0 ? flatHalfW : -flatHalfW) + c * cornerR
      const nOffset = s * halfT

      positions.push(
        pt.x + x,
        pt.y + normal.y * nOffset,
        pt.z + normal.z * nOffset,
      )
      uvs.push(j / PROFILE_SEGS, u)
    }
  }

  const stride = PROFILE_SEGS + 1
  for (let i = 0; i < RING_COUNT; i++) {
    for (let j = 0; j < PROFILE_SEGS; j++) {
      const a = i * stride + j
      const b = (i + 1) * stride + j
      const c = (i + 1) * stride + (j + 1)
      const d = i * stride + (j + 1)
      indices.push(a, b, d)
      indices.push(b, c, d)
    }
  }

  const geom = new THREE.BufferGeometry()
  geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2))
  geom.setIndex(indices)
  geom.computeVertexNormals()
  return geom
}

/**
 * Builds a smooth beveled 3D circular snap-button stud (LatheGeometry) with subtle center dimple.
 */
function buildSnapStudGeometry(radius: number, depth: number): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0, depth * 0.72),
    new THREE.Vector2(radius * 0.38, depth * 0.78),
    new THREE.Vector2(radius * 0.52, depth * 0.96),
    new THREE.Vector2(radius * 0.72, depth),
    new THREE.Vector2(radius * 0.92, depth * 0.84),
    new THREE.Vector2(radius, depth * 0.45),
    new THREE.Vector2(radius * 0.98, 0),
    new THREE.Vector2(0, 0),
  ]
  const geom = new THREE.LatheGeometry(pts, 32)
  geom.rotateX(Math.PI / 2)
  geom.computeVertexNormals()
  return geom
}

/**
 * Dark smoked translucent PVC material calibrated directly to Axi Moris (detail.av1.mp4):
 * dark smoky glass-vinyl (not shiny silver metal!) with soft glossy clearcoat rim glints.
 */
export function createSmokedPvcMaterial(opacity = 0.82): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#141920"),
    roughness: 0.2,
    metalness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    iridescence: 0.35,
    iridescenceIOR: 1.36,
    iridescenceThicknessRange: [180, 440],
    transparent: true,
    opacity,
    side: THREE.FrontSide,
    envMapIntensity: 0.82,
  })
}

export function createSnapStudMaterial(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#222830"),
    roughness: 0.22,
    metalness: 0.48,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    envMapIntensity: 1.05,
  })
}

/**
 * Creates a complete organic 3D curved translucent smoked-PVC badge clip + front/back 3D snap studs.
 */
export function createBadgeClipGroup(
  spec: BadgeClipSpec,
  sharedStrapMat?: THREE.Material,
  sharedStudMat?: THREE.Material,
): { group: THREE.Group; geometries: THREE.BufferGeometry[]; ownMaterials: THREE.Material[] } {
  const group = new THREE.Group()
  const ownMaterials: THREE.Material[] = []

  const strapMat = sharedStrapMat ?? createSmokedPvcMaterial(0.82)
  const studMat = sharedStudMat ?? createSnapStudMaterial()
  if (!sharedStrapMat) ownMaterials.push(strapMat)
  if (!sharedStudMat) ownMaterials.push(studMat)

  const strapGeom = buildSweptStrapGeometry(spec)
  const strapMesh = new THREE.Mesh(strapGeom, strapMat)
  strapMesh.renderOrder = 3
  group.add(strapMesh)

  const studDepth = spec.studRadius * 0.42
  const studGeom = buildSnapStudGeometry(spec.studRadius, studDepth)
  const frontStudZ = spec.strapThickness * 0.92
  const frontStud = new THREE.Mesh(studGeom, studMat)
  frontStud.position.set(0, spec.pinchY, frontStudZ)
  frontStud.renderOrder = 4
  group.add(frontStud)

  const backStud = new THREE.Mesh(studGeom, studMat)
  backStud.rotation.y = Math.PI
  backStud.position.set(0, spec.pinchY, -frontStudZ)
  backStud.renderOrder = 4
  group.add(backStud)

  return { group, geometries: [strapGeom, studGeom], ownMaterials }
}

/**
 * Applies Spline-style studio RoomEnvironment reflections + Axi Moris emerald/cobalt rim lighting.
 */
export function setupAxiStudioLighting(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
): () => void {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const roomEnv = new RoomEnvironment()
  const envRT = pmrem.fromScene(roomEnv, 0.04)
  scene.environment = envRT.texture

  const ambient = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambient)

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35)
  keyLight.position.set(3.2, 5.5, 6.2)
  scene.add(keyLight)

  const emeraldRim = new THREE.DirectionalLight(0x3ade42, 1.25)
  emeraldRim.position.set(-4.2, 3.2, 3.4)
  scene.add(emeraldRim)

  const cobaltRim = new THREE.DirectionalLight(0x2574d8, 1.35)
  cobaltRim.position.set(4.4, 2.8, 3.0)
  scene.add(cobaltRim)

  const backFill = new THREE.DirectionalLight(0xdbeafe, 0.75)
  backFill.position.set(-2.5, -3.0, -5.0)
  scene.add(backFill)

  return () => {
    roomEnv.dispose()
    envRT.dispose()
    pmrem.dispose()
  }
}

export interface DynamicLanyardController {
  mesh: THREE.Mesh
  update: (
    leftAnchor: THREE.Vector3,
    rightAnchor: THREE.Vector3,
    eyeletCenter: THREE.Vector3,
    eyeletAxisX: THREE.Vector3,
    restArmLen: number,
    bowX: number,
  ) => void
  dispose: () => void
}

export interface DynamicLanyardOptions {
  /**
   * When true, both upper ends wrap organically OVER & BEHIND a horizontal round rail
   * centered at leftAnchor.y / rightAnchor.y (with radius `barRadius`), instead of terminating flat.
   */
  railWrap?: boolean
  barRadius?: number
}

/**
 * Creates a zero-allocation, 60fps smooth matte-black 3D lanyard ribbon that threads physically
 * THROUGH the upper eyelet hole of the 3D PVC clip (and optionally wraps organically over & behind
 * a horizontal stainless-steel rail using a singularity-free parallel-transport Bishop frame!).
 */
export function createDynamicLanyardMesh(
  options: DynamicLanyardOptions = {},
): DynamicLanyardController {
  const railWrap = !!options.railWrap
  const barR = options.barRadius ?? 9

  const WRAP_SEGS = railWrap ? 14 : 0
  const ARM_SEGS = 18
  const TUNNEL_SEGS = 8
  const TOTAL_SEGS = WRAP_SEGS + ARM_SEGS + TUNNEL_SEGS + ARM_SEGS + WRAP_SEGS
  const RING_PTS = 10
  const STRIDE = RING_PTS + 1

  const vertCount = (TOTAL_SEGS + 1) * STRIDE
  const positions = new Float32Array(vertCount * 3)
  const uvs = new Float32Array(vertCount * 2)
  const indices: number[] = []

  for (let i = 0; i <= TOTAL_SEGS; i++) {
    const v = i / TOTAL_SEGS
    for (let j = 0; j <= RING_PTS; j++) {
      const idx = i * STRIDE + j
      uvs[idx * 2] = j / RING_PTS
      uvs[idx * 2 + 1] = v
    }
  }

  for (let i = 0; i < TOTAL_SEGS; i++) {
    for (let j = 0; j < RING_PTS; j++) {
      const a = i * STRIDE + j
      const b = (i + 1) * STRIDE + j
      const c = (i + 1) * STRIDE + (j + 1)
      const d = i * STRIDE + (j + 1)
      // Outward-facing winding for right-handed (W, F, T) frame
      indices.push(a, d, b)
      indices.push(b, d, c)
    }
  }

  const geom = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(positions, 3)
  posAttr.setUsage(THREE.DynamicDrawUsage)
  geom.setAttribute("position", posAttr)
  geom.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
  geom.setIndex(indices)

  const mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#14171d"),
    roughness: 0.84,
    metalness: 0.05,
    envMapIntensity: 0.55,
  })

  const mesh = new THREE.Mesh(geom, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 2

  // Pre-allocated scratch vectors (zero per-frame GC!)
  const spine: THREE.Vector3[] = Array.from({ length: TOTAL_SEGS + 1 }, () => new THREE.Vector3())
  const armStartL = new THREE.Vector3()
  const armEndR = new THREE.Vector3()
  const eyeLeft = new THREE.Vector3()
  const eyeRight = new THREE.Vector3()
  const eyeMid = new THREE.Vector3()
  const c1L = new THREE.Vector3()
  const c2L = new THREE.Vector3()
  const c1R = new THREE.Vector3()
  const c2R = new THREE.Vector3()
  const tan = new THREE.Vector3()
  const prevF = new THREE.Vector3()
  const front = new THREE.Vector3()
  const widthDir = new THREE.Vector3()

  const evalCubic = (
    out: THREE.Vector3,
    p0: THREE.Vector3,
    p1: THREE.Vector3,
    p2: THREE.Vector3,
    p3: THREE.Vector3,
    t: number,
  ) => {
    const it = 1 - t
    const b0 = it * it * it
    const b1 = 3 * it * it * t
    const b2 = 3 * it * t * t
    const b3 = t * t * t
    out.set(
      b0 * p0.x + b1 * p1.x + b2 * p2.x + b3 * p3.x,
      b0 * p0.y + b1 * p1.y + b2 * p2.y + b3 * p3.y,
      b0 * p0.z + b1 * p1.z + b2 * p2.z + b3 * p3.z,
    )
  }

  const update = (
    leftAnchor: THREE.Vector3,
    rightAnchor: THREE.Vector3,
    eyeletCenter: THREE.Vector3,
    eyeletAxisX: THREE.Vector3,
    restArmLen: number,
    bowX: number,
  ) => {
    const axisSign = eyeletAxisX.x >= 0 ? 1 : -1
    const axX = eyeletAxisX.x * axisSign
    const axY = eyeletAxisX.y * axisSign
    const axZ = eyeletAxisX.z * axisSign

    const halfTunnel = 15.5
    eyeLeft.set(
      eyeletCenter.x - axX * halfTunnel,
      eyeletCenter.y - axY * halfTunnel + 1.5,
      eyeletCenter.z - axZ * halfTunnel,
    )
    eyeRight.set(
      eyeletCenter.x + axX * halfTunnel,
      eyeletCenter.y + axY * halfTunnel + 1.5,
      eyeletCenter.z + axZ * halfTunnel,
    )
    eyeMid.set(eyeletCenter.x, eyeletCenter.y - 2.5, eyeletCenter.z)

    // 1. Optional Left Wrap Loop around horizontal chrome rail (back -> over top -> front-bottom)
    const wrapR = barR + 2.6
    let cursor = 0
    if (railWrap) {
      // Smooth 226° wrap around the horizontal round rail: back (-Z) -> over top (+Y) -> front-bottom (+Z)
      for (let k = 0; k <= WRAP_SEGS; k++) {
        const t = k / WRAP_SEGS
        const theta = THREE.MathUtils.lerp(-0.14 * Math.PI, 1.12 * Math.PI, t)
        const leadX = t > 0.72 ? ((t - 0.72) / 0.28) * 3.5 : 0
        spine[k].set(
          leftAnchor.x + leadX,
          leftAnchor.y + Math.sin(theta) * wrapR,
          leftAnchor.z - Math.cos(theta) * wrapR,
        )
      }
      armStartL.copy(spine[WRAP_SEGS])
      cursor = WRAP_SEGS
    } else {
      armStartL.copy(leftAnchor)
      spine[0].copy(leftAnchor)
      cursor = 0
    }

    // 2. Right wrap start/end position on front-bottom of rail
    if (railWrap) {
      const thetaStartR = 1.12 * Math.PI
      armEndR.set(
        rightAnchor.x - 3.5,
        rightAnchor.y + Math.sin(thetaStartR) * wrapR,
        rightAnchor.z - Math.cos(thetaStartR) * wrapR,
      )
    } else {
      armEndR.copy(rightAnchor)
    }

    // Natural gravity-draped V-taper (taut clean V at rest, soft realistic fabric sag when pushed slack!)
    const distL = armStartL.distanceTo(eyeLeft)
    const slackL = Math.max(0, restArmLen - distL)
    const sagL = slackL * 0.56
    const outL = slackL * 0.22

    c1L.set(
      THREE.MathUtils.lerp(armStartL.x, eyeLeft.x, 0.34) - outL * 0.55 + bowX * 0.55,
      THREE.MathUtils.lerp(armStartL.y, eyeLeft.y, 0.38) - sagL * 0.65,
      THREE.MathUtils.lerp(armStartL.z, eyeLeft.z, 0.36),
    )
    c2L.set(
      THREE.MathUtils.lerp(armStartL.x, eyeLeft.x, 0.76) - outL - 3.5 + bowX,
      THREE.MathUtils.lerp(armStartL.y, eyeLeft.y, 0.78) - sagL + 3.5,
      THREE.MathUtils.lerp(armStartL.z, eyeLeft.z, 0.78),
    )

    const distR = armEndR.distanceTo(eyeRight)
    const slackR = Math.max(0, restArmLen - distR)
    const sagR = slackR * 0.56
    const outR = slackR * 0.22

    c1R.set(
      THREE.MathUtils.lerp(eyeRight.x, armEndR.x, 0.24) + outR + 3.5 + bowX,
      THREE.MathUtils.lerp(eyeRight.y, armEndR.y, 0.22) - sagR + 3.5,
      THREE.MathUtils.lerp(eyeRight.z, armEndR.z, 0.22),
    )
    c2R.set(
      THREE.MathUtils.lerp(eyeRight.x, armEndR.x, 0.66) + outR * 0.55 + bowX * 0.55,
      THREE.MathUtils.lerp(eyeRight.y, armEndR.y, 0.62) - sagR * 0.65,
      THREE.MathUtils.lerp(eyeRight.z, armEndR.z, 0.64),
    )

    // Sample Left V-Arm
    for (let i = 1; i <= ARM_SEGS; i++) {
      evalCubic(spine[cursor + i], armStartL, c1L, c2L, eyeLeft, i / ARM_SEGS)
    }
    cursor += ARM_SEGS

    // Sample Smooth Pass Through the Eyelet Tunnel
    for (let k = 1; k < TUNNEL_SEGS; k++) {
      const t = k / TUNNEL_SEGS
      const it = 1 - t
      spine[cursor + k].set(
        it * it * eyeLeft.x + 2 * it * t * eyeMid.x + t * t * eyeRight.x,
        it * it * eyeLeft.y + 2 * it * t * eyeMid.y + t * t * eyeRight.y,
        it * it * eyeLeft.z + 2 * it * t * eyeMid.z + t * t * eyeRight.z,
      )
    }
    cursor += TUNNEL_SEGS
    spine[cursor].copy(eyeRight)

    // Sample Right V-Arm
    for (let i = 1; i <= ARM_SEGS; i++) {
      evalCubic(spine[cursor + i], eyeRight, c1R, c2R, armEndR, i / ARM_SEGS)
    }
    cursor += ARM_SEGS

    // Optional Right Wrap Loop around horizontal chrome rail (front-bottom -> over top -> back!)
    if (railWrap) {
      for (let k = 1; k <= WRAP_SEGS; k++) {
        const t = k / WRAP_SEGS
        const theta = THREE.MathUtils.lerp(1.12 * Math.PI, -0.14 * Math.PI, t)
        const leadX = t < 0.28 ? ((0.28 - t) / 0.28) * -3.5 : 0
        spine[cursor + k].set(
          rightAnchor.x + leadX,
          rightAnchor.y + Math.sin(theta) * wrapR,
          rightAnchor.z - Math.cos(theta) * wrapR,
        )
      }
    }

    // Singularity-free Parallel Transport (Bishop Frame) sweep from start -> end
    // Keeps ribbon completely flat around both round chrome rail wraps AND through the eyelet!
    if (railWrap) {
      prevF.set(0, -0.35, -0.94).normalize()
    } else {
      prevF.set(0, 0, 1)
    }

    const tunnelCenterIdx = WRAP_SEGS + ARM_SEGS + TUNNEL_SEGS * 0.5
    for (let i = 0; i <= TOTAL_SEGS; i++) {
      const prev = spine[Math.max(0, i - 1)]
      const next = spine[Math.min(TOTAL_SEGS, i + 1)]
      tan.subVectors(next, prev).normalize()

      const dotT = prevF.dot(tan)
      front.set(prevF.x - tan.x * dotT, prevF.y - tan.y * dotT, prevF.z - tan.z * dotT)
      if (front.lengthSq() < 1e-6) front.set(0, 0, 1)
      else front.normalize()
      widthDir.crossVectors(front, tan).normalize()
      prevF.copy(front)

      // Taper smoothly narrower inside the eyelet tunnel; full sleek ribbon width on V-arms & rail wrap
      const distFromTunnel = Math.min(Math.abs(i - tunnelCenterIdx) / (TUNNEL_SEGS * 0.75), 1)
      const halfW = THREE.MathUtils.lerp(4.6, 6.7, distFromTunnel)
      const halfThick = 2.25

      const pt = spine[i]
      for (let j = 0; j <= RING_PTS; j++) {
        const theta = ((j % RING_PTS) / RING_PTS) * Math.PI * 2
        const c = Math.cos(theta) * halfW
        const s = Math.sin(theta) * halfThick
        const off = (i * STRIDE + j) * 3
        positions[off] = pt.x + widthDir.x * c + front.x * s
        positions[off + 1] = pt.y + widthDir.y * c + front.y * s
        positions[off + 2] = pt.z + widthDir.z * c + front.z * s
      }
    }

    posAttr.needsUpdate = true
    geom.computeVertexNormals()
  }

  const dispose = () => {
    geom.dispose()
    mat.dispose()
  }

  return { mesh, update, dispose }
}
