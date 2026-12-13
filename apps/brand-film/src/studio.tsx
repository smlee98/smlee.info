import { useMemo } from "react"
import { useThree } from "@react-three/fiber"
import * as T from "three"
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js"

export const ceramic = new T.MeshPhysicalMaterial({
  color: 0x237dff,
  roughness: 0.33,
  metalness: 0.035,
  clearcoat: 0.24,
  clearcoatRoughness: 0.22,
})
export const satin = new T.MeshPhysicalMaterial({
  color: 0x98c6ff,
  roughness: 0.38,
})
export const milk = new T.MeshPhysicalMaterial({
  color: 0xf5f8ff,
  roughness: 0.52,
})
export const glass = new T.MeshPhysicalMaterial({
  color: 0xaddcff,
  roughness: 0.16,
  transmission: 0.77,
  thickness: 1.15,
  ior: 1.45,
  clearcoat: 0.35,
  attenuationColor: 0x6caaff,
  attenuationDistance: 1.9,
})

// Linear HDR cyclorama and rectangular diffusion panels reflected in the glaze.
function softboxes(gl: T.WebGLRenderer) {
  const room = new T.Scene()
  room.background = new T.Color(0.23, 0.32, 0.51)
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    p: number
  ) {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        color: new T.Color(p, p * 1.02, p * 1.06),
        side: T.DoubleSide,
      })
    )
    mesh.position.set(x, y, z)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  box(-4, 5, 2, 7, 8, 4.6)
  box(3, 2, -4, 3.2, 8, 4.8)
  box(5, 1, 3, 2, 6, 1.6)
  box(0, -4, 1, 9, 7, 0.62)
  box(-1, 2, 6, 7, 3, 1.4)
  const generator = new T.PMREMGenerator(gl)
  const map = generator.fromScene(room, 0.115, 0.1, 20).texture
  generator.dispose()
  room.children.forEach((o) => {
    if (o instanceof T.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return map
}

const boxes = new Map<string, T.BufferGeometry>()
export function slab(w: number, h: number, d: number, r: number) {
  const key = [w, h, d, r].join()
  if (!boxes.has(key)) boxes.set(key, new RoundedBoxGeometry(w, h, d, 5, r))
  return boxes.get(key)!
}
export function Studio({
  night = 0,
  phase = 0,
}: {
  night?: number
  phase?: number
}) {
  const gl = useThree((s) => s.gl)
  const env = useMemo(() => softboxes(gl), [gl])
  const color = new T.Color(0xf4f7fc).lerp(new T.Color(0x0a172e), night)
  return (
    <>
      <primitive object={env} attach="environment" />
      <color attach="background" args={[color]} />
      <directionalLight
        position={[-4 + phase, 7, 4]}
        intensity={1.3 - night * 0.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-normalBias={0.018}
        shadow-bias={-0.00025}
        shadow-radius={14}
      />
      <directionalLight
        color="#bfdfff"
        position={[4, 2, -4]}
        intensity={1.4 + night}
      />
      <hemisphereLight args={[0xffffff, 0x92b1da, 0.4]} />
    </>
  )
}

// Two tapered, twisted leaves. The raised inner tips pass in front of one
// another like a lap joint rather than meeting at a hard, flat seam.
function petal(lower: boolean) {
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 100 }, (_, i) => {
      const t = i / 99,
        a = (0.185 + 1.365 * t) * Math.PI
      return new T.Vector3(
        1.12 * Math.cos(a),
        0.72 + 0.9 * Math.sin(a),
        0.22 * Math.sin(t * Math.PI * 1.48)
      )
    })
  )
  const cols = 80,
    rows = 142,
    cap = 18
  const points: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const hue = lower
    ? [0x56b8ff, 0x0867fc, 0x123ad6]
    : [0x48aaff, 0x087aff, 0x113bda]
  const [tip, body, root] = hue.map((v) => new T.Color(v))
  for (let i = -cap; i <= rows + cap; i++) {
    const u = T.MathUtils.clamp(i / rows, 0, 1)
    const tangent = path.getTangentAt(u)
    const axis = new T.Vector3(-tangent.y, tangent.x, 0).normalize()
    axis.applyAxisAngle(
      tangent,
      -0.41 + 1.67 * Math.sin(Math.PI * u) - 0.32 * u
    )
    const binormal = tangent.clone().cross(axis).normalize()
    const angle = ((i - u * rows) / cap) * Math.PI * 0.5
    const center = path
      .getPointAt(u)
      .addScaledVector(tangent, Math.sin(angle) * (u < 0.5 ? 0.58 : 0.41))
    const w = 0.49 + 0.13 * Math.cos(Math.PI * u)
    const d = 0.45 + 0.055 * Math.cos(Math.PI * u)
    for (let j = 0; j < cols; j++) {
      const a = (j / cols) * Math.PI * 2
      const pt = center
        .clone()
        .addScaledVector(axis, w * Math.cos(a) * Math.cos(angle))
        .addScaledVector(binormal, d * Math.sin(a) * Math.cos(angle))
      points.push(...pt.toArray())
      const c = tip
        .clone()
        .lerp(body, T.MathUtils.smoothstep(u, 0.04, 0.58))
        .lerp(root, T.MathUtils.smoothstep(u, 0.45, 0.96))
      c.multiplyScalar(0.83 + 0.17 * Math.cos(a))
      colors.push(...c.toArray())
      if (i < rows + cap) {
        const k = (i + cap) * cols + j,
          l = (i + cap) * cols + ((j + 1) % cols)
        indices.push(k, l, k + cols, l, l + cols, k + cols)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3))
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
const petals = [petal(false), petal(true)]
const hook = petals[0]
const porcelain = new T.MeshPhysicalMaterial({
  vertexColors: true,
  roughness: 0.33,
  metalness: 0.07,
  clearcoat: 0.38,
  clearcoatRoughness: 0.33,
  sheen: 0.06,
  sheenRoughness: 0.54,
  sheenColor: 0x9ecaff,
})
export function Mark({ gap = 0.205 }: { gap?: number }) {
  const separation = gap - 0.205
  return (
    <group dispose={null}>
      {petals.map((g, i) => (
        <group key={i} rotation-z={i * Math.PI}>
          <mesh
            geometry={g}
            material={porcelain}
            castShadow
            receiveShadow
            position={[-separation, 0.32 + separation * 0.87, i ? -0.34 : 0.34]}
            rotation={[0.17 * separation, 0, 0.16 * separation - 0.15]}
          />
        </group>
      ))}
    </group>
  )
}

export function Study({ variant }: { variant: number }) {
  return (
    <group rotation={[0.32, -0.46, 0.14]} dispose={null}>
      {variant === 0 ? (
        <Mark gap={0.21} />
      ) : variant === 1 ? (
        [-1, 0, 1].map((i) => (
          <mesh
            key={i}
            castShadow
            receiveShadow
            geometry={slab(3.9, 0.64, 2.9, 0.31)}
            position={[i * 0.28, i * 0.88, 0]}
            rotation-y={i * 0.35}
            material={[satin, glass, ceramic][i + 1]}
          />
        ))
      ) : (
        [0, 1, 2].map((i) => (
          <mesh
            key={i}
            castShadow
            receiveShadow
            geometry={hook}
            scale={0.78}
            position-z={i * 0.34}
            rotation-z={(i * Math.PI * 2) / 3}
            material={[ceramic, satin, glass][i]}
          />
        ))
      )}
    </group>
  )
}
