import { useLayoutEffect } from "react"
import { useThree } from "@react-three/fiber"
import * as T from "three"

import { land, pulse, step } from "./motion"
import { Backdrop, Interface, Sources, Switches, Tower } from "./sets"
import { ceramic, glass, Mark, milk, satin, slab } from "./studio"

function Camera({ t }: { t: number }) {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    const macro = 1 - step(t, -1.6, 2.9)
    const rise = pulse(t, 8, 10, 13.8)
    const focus = pulse(t, 14, 17.5, 20)
    const turn = pulse(t, 20, 23, 26)
    const x = -0.85 * macro + 0.6 * turn
    camera.position.set(
      x,
      rise * 0.7,
      12 - 9.55 * macro - 0.45 * focus - 0.3 * turn
    )
    camera.lookAt(x * 0.3, rise * 0.17, 0)
  }, [camera, t])
  return null
}

// The return key is a physical beat, not a caption: the surrounding
// modules start moving only after the white arrow lands on the key.
const arrowShape = new T.Shape()
arrowShape.moveTo(-0.45, -0.048)
for (const [x, y] of [
  [0.24, -0.048],
  [0.01, -0.277],
  [0.08, -0.352],
  [0.43, 0],
  [0.08, 0.352],
  [0.01, 0.277],
  [0.24, 0.048],
  [-0.45, 0.048],
])
  arrowShape.lineTo(x, y)
arrowShape.closePath()
const arrow = new T.ExtrudeGeometry(arrowShape, {
  depth: 0.035,
  bevelThickness: 0.016,
  bevelSize: 0.021,
  bevelSegments: 6,
})
const ripple = new T.TorusGeometry(1, 0.021, 16, 128)
function Tap({ t }: { t: number }) {
  const press = pulse(t, 0.19, 0.44, 0.92)
  const release = step(t, 0.69, 1.81)
  const radius = step(t, 0.35, 1.43)
  return (
    <group
      position={[-0.25 + release * 1.6, 0.05, 1.41]}
      rotation={[0.34, -0.41, -0.14 + 0.72 * release]}
      scale={0.89 * (1 - release)}
    >
      <mesh geometry={ripple} scale={0.66 + radius * 2.7} position-z={0.03}>
        <meshBasicMaterial
          color="#4299ff"
          transparent
          opacity={0.6 * Math.sin(radius * Math.PI)}
          depthWrite={false}
        />
      </mesh>
      <mesh
        geometry={slab(1.78, 1.78, 0.55, 0.26)}
        material={milk}
        receiveShadow
      />
      <group position-z={0.38 - 0.24 * press}>
        <mesh
          geometry={slab(1.57, 1.57, 0.57, 0.28)}
          material={ceramic}
          castShadow
          receiveShadow
        />
        <mesh geometry={arrow} material={milk} position-z={0.301} castShadow />
      </group>
    </group>
  )
}
const finishes = [ceramic, glass, milk, satin]
function Scatter({ t }: { t: number }) {
  return (
    <>
      {Array.from({ length: 16 }, (_, i) => {
        const a = i * 2.4
        const p = step(t, 0.64 + i * 0.052, 2.38 + i * 0.05)
        const r = 1.56 + (i % 4) * 0.84
        const z = (i % 5) * 0.96 - 2.3
        return (
          <mesh
            key={i}
            castShadow
            receiveShadow
            material={finishes[i % 4]}
            geometry={slab(0.82 + (i % 3) * 0.25, 0.63, 0.66, 0.31)}
            position={[
              Math.cos(a) * r * (1 - p) + (2.1 + Math.sin(a) * 1.55) * p,
              Math.sin(a) * r * (1 - p) + Math.cos(a) * 1.46 * p,
              z * (1 - p) - p * 0.4,
            ]}
            scale={1 - step(p, 0.72, 1)}
            rotation={[
              (0.62 + (i % 4)) * (1 - p),
              a * 0.32 * (1 - p),
              Math.sin(a) * 1.5 * (1 - p),
            ]}
          />
        )
      })}
    </>
  )
}

function Opening({ t }: { t: number }) {
  const assemble = step(t, 0.4, 3.52)
  const lock = land(t, 3.14)
  const name = step(t, 5.39, 6.61)
  const exit = step(t, 7.45, 8.12)
  const across = step(t, 5.51, 6.35)
  const float = pulse(t, 3.56, 5.5, 7.88)
  return (
    <>
      {t < 1.81 && <Tap t={t} />}
      {t < 3.25 && <Scatter t={t} />}
      <group
        position={[
          2.31 * step(t, 0.28, 2.51) - 4.02 * across - 2.32 * exit,
          0.09 * float - 1.94 * exit,
          0,
        ]}
        rotation={[
          1.07 - 0.86 * assemble - 0.39 * name + exit * 1.1,
          -1.07 + 0.81 * assemble + 0.6 * name,
          0.54 * (1 - assemble) + 0.23 - 0.4 * name,
        ]}
        scale={(0.876 + 0.038 * float - 0.14 * across) * (1 - exit)}
      >
        <Mark gap={0.206 + (1 - assemble) * 1.68 + 0.36 * (1 - lock)} />
      </group>
    </>
  )
}

function Closing({ t }: { t: number }) {
  const settle = land(t, 31.56)
  const sign = step(t, 35.62, 37.24)
  const close = step(t, 36.1, 37.94)
  return (
    <group
      position={[
        -1.66 * sign + 0.52 * (1 - settle),
        1.2 * (1 - sign) * settle,
        0.7 * (1 - settle),
      ]}
      rotation={[
        0.14 + 0.14 * sign,
        -0.28 - 0.19 * close + 1.4 * (1 - settle),
        0.18 + 0.09 * (1 - close),
      ]}
      scale={settle * (0.394 + sign * 0.31)}
    >
      <Mark
        gap={0.205 + (1 - settle) * 1.2 + 0.13 * pulse(t, 35.7, 36.6, 37.8)}
      />
    </group>
  )
}

export function Stage({ t, night }: { t: number; night: number }) {
  const centered = step(t, 31.52, 32.5) - step(t, 35.62, 37.52)
  const fan = step(t, 7.45, 8.24) - step(t, 10.57, 11.7)
  const ui = step(t, 13.42, 14.6) - step(t, 19.26, 20)
  return (
    <group dispose={null}>
      <Camera t={t} />
      <Backdrop
        x={
          0.717 -
          0.217 * centered -
          0.38 *
            (step(t, 5.51, 6.35) - step(t, 7.41, 8.06) + step(t, 35.62, 37.24))
        }
        height={
          0.095 +
          0.423 * centered +
          0.08 * ui +
          0.075 *
            (step(t, 5.51, 6.42) - step(t, 7.41, 8.06) + step(t, 35.62, 37.24))
        }
        weight={step(t, 1.55, 3.5) * (0.46 - 0.21 * centered) * (1 - fan)}
        night={night}
      />
      {t < 8.12 && <Opening t={t} />}
      {t > 7.45 && t < 14.65 && <Tower t={t} />}
      {t >= 13.33 && t < 20.52 && <Interface t={t} />}
      {t > 19.95 && t < 26.3 && <Sources t={t} />}
      {t > 25.35 && t < 32.19 && <Switches t={t} />}
      {t > 19.08 && t < 20.58 && <Portal t={t} />}
      {t >= 31.56 && <Closing t={t} />}
    </group>
  )
}

// Follow the blue submit key through the lens, concealing the set change.
function Portal({ t }: { t: number }) {
  const press = land(t, 19.08)
  const travel = step(t, 19.32, 20)
  const leave = step(t, 20, 20.58)
  const amount = pulse(t, 19.48, 20, 20.44)
  return (
    <mesh
      geometry={slab(1, 1, 0.46, 0.2)}
      material={ceramic}
      position={[
        1.78 * (1 - travel) - 3 * leave,
        0.18 * (1 - travel) + 1.1 * leave,
        5.4 + 4.4 * amount - 5 * leave,
      ]}
      rotation={[
        0.28 * (1 - amount),
        -0.33 - 0.17 * amount,
        0.14 + 0.29 * amount,
      ]}
      scale={press * (0.26 + 1.81 * amount) * (1 - leave)}
    />
  )
}
