import { useLoader } from "@react-three/fiber"
import { staticFile } from "remotion"
import * as T from "three"

import { land, pulse, step } from "./motion"
import { ceramic, glass, milk, satin, slab } from "./studio"

type Vector = [number, number, number]
type PartProps = {
  size: [number, number, number, number]
  at?: Vector
  turn?: Vector
  finish?: T.Material
}
function Part({ size, at, turn, finish = milk }: PartProps) {
  return (
    <mesh
      castShadow
      receiveShadow
      position={at}
      rotation={turn}
      material={finish}
      geometry={slab(...size)}
    />
  )
}
const bgVertex =
  "varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.99999,1.);}"
const bgFragment = `
varying vec2 coord;
uniform float night,x,height,weight;
void main(){
 vec2 p=coord;
 vec3 c=mix(vec3(.916,.952,1.),vec3(1.,.998,.996),smoothstep(.0,.85,p.y+.27*p.x));
 float light=length((p-vec2(x,.52))*vec2(1.32,1.));
 c-=vec3(.137,.063,.006)*exp(-6.*light*light);
 c+=vec3(.072,.022,.009)*exp(-19.*dot(p-vec2(x-.3,.74),p-vec2(x-.3,.74)));
 c+=vec3(.013,.043,.032)*exp(-27.*dot(p-vec2(x+.16,.31),p-vec2(x+.16,.31)));
 float wipe=smoothstep(.0,.41,1.42*night-p.x);
 c=mix(c,vec3(.037,.068,.143)+vec3(.028,.19,.44)*exp(-8.*dot(p-vec2(.21,.54),p-vec2(.21,.54))),wipe);
 vec2 d=(p-vec2(x,height))*vec2(6.4,32.);
 c-=weight*(1.-night)*vec3(.315,.286,.204)*(.51*exp(-dot(d,d))+.36*exp(-dot(d*.62,d*.62)));
 c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5)/255.;
 gl_FragColor=vec4(c,1.);
}`
export function Backdrop({
  x = 0.72,
  height = 0.105,
  weight = 0.8,
  night = 0,
}) {
  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        depthWrite={false}
        vertexShader={bgVertex}
        fragmentShader={bgFragment}
        uniforms={{
          x: { value: x },
          height: { value: height },
          weight: { value: weight },
          night: { value: night },
        }}
      />
    </mesh>
  )
}

const layers = [ceramic, milk, satin, milk, glass, ceramic]
const rim = new T.MeshPhysicalMaterial({
  color: 0x418eff,
  metalness: 0.25,
  roughness: 0.23,
  clearcoat: 0.4,
})
const ink = new T.MeshPhysicalMaterial({ color: 0x152846, roughness: 0.35 })
const translucent = new T.MeshPhysicalMaterial({
  color: 0xd6efff,
  transmission: 0.9,
  thickness: 0.22,
  ior: 1.33,
  roughness: 0.09,
  clearcoat: 0.42,
})
const circle = new T.SphereGeometry(1, 48, 32)
const lensRim = new T.TorusGeometry(0.79, 0.1, 32, 96)
function Lens({ t }: { t: number }) {
  const reveal = land(t, 22.08)
  const read = step(t, 22.7, 24.17)
  return (
    <group
      position={[-0.57 + 1.18 * read, 0.62 - 0.84 * read, 0.66]}
      scale={reveal}
      rotation={[0.04, -0.19, 0.22 - 0.3 * read]}
    >
      <mesh
        geometry={circle}
        scale={[0.76, 0.76, 0.17]}
        material={translucent}
      />
      <mesh geometry={lensRim} material={rim} castShadow receiveShadow />
      <Part
        size={[0.28, 1.14, 0.29, 0.14]}
        at={[0.935, -0.935, 0]}
        turn={[0, 0, 0.7854]}
        finish={ceramic}
      />
      <Part
        size={[0.31, 0.12, 0.31, 0.06]}
        at={[0.69, -0.69, 0]}
        turn={[0, 0, 0.7854]}
        finish={satin}
      />
    </group>
  )
}

export function Tower({ t }: { t: number }) {
  // Fan the leaves below the year, then bind the same six into a stack.
  const fan = 1 - step(t, 10.5, 11.77)
  const grow = step(t, 7.5, 11.34),
    align = step(t, 10, 12.9),
    unfold = step(t, 13.33, 14.24)
  return (
    <group
      position={[
        2.14 * (1 - fan) - 0.16 * unfold,
        0.74 * (1 - grow) * (1 - fan) - 2.06 * fan,
        0,
      ]}
      rotation={[
        0.36 - 0.24 * align + unfold * 1.86 + 0.14 * fan,
        -0.65 + 0.49 * align - 0.39 * unfold + 0.65 * fan,
        0.05 * (1 - align) * (1 - fan) + 0.19 * unfold,
      ]}
      scale={0.94}
    >
      {layers.map((finish, i) => {
        const add = land(t, [7.46, 7.92, 8.33, 8.94, 9.39, 9.92][i]),
          exit = step(t, 13.26 + i * 0.04, 13.85 + i * 0.04)
        const y =
          (i - 2.5) * 0.59 * (1 - unfold) +
          (1 - add) * 1.32 +
          unfold * (i === 5 ? -0.8 : -1.3)
        if (i === 5 && t >= 13.33) return null
        return (
          <group
            key={i}
            position={[
              (1 - add) * 0.86 + fan * (i - 2.5) * 1.75,
              y * (1 - fan) +
                fan * (0.46 - Math.pow(i - 2.5, 2) * 0.058 - 1.4 * (1 - add)),
              fan * (i - 2.5) * 0.23,
            ]}
            rotation-z={fan * (-0.59 + 0.022 * i)}
            rotation-y={
              (i - 2.5) * 0.15 * (1 - align) + 0.58 * (1 - add) + 0.38 * fan
            }
            scale={[
              add * (1 - exit + 0.44 * unfold * (1 - exit)),
              add * (1 - exit),
              add * (1 - exit),
            ]}
          >
            <Part size={[3.25, 0.43, 2.55, 0.2]} finish={finish} />
          </group>
        )
      })}
    </group>
  )
}

function Surface({
  file,
  width,
  height,
}: {
  file: string
  width: number
  height: number
}) {
  const image = useLoader(T.TextureLoader, staticFile(file + ".png"))
  return (
    <mesh position-z={0.101}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial
        map={image}
        map-colorSpace={T.SRGBColorSpace}
        map-anisotropy={8}
        toneMapped={false}
      />
    </mesh>
  )
}
export function Interface({ t }: { t: number }) {
  const enter = step(t, 13.33, 14.52),
    exit = step(t, 19.96, 20.04)
  const lift = land(t, 15.47),
    focus = pulse(t, 16.26, 17.61, 19.42)
  const cards = land(t, 14.68)
  const push = step(t, 17.21, 18.64)
  return (
    <group
      position={[
        2.14 - 0.16 * enter - 2.27 * push,
        1.375 * (1 - enter) + 0.02 - 0.24 * push,
        0.167 * (1 - enter) + 2.65 * push,
      ]}
      rotation={[
        0.41 - 1.86 * (1 - enter) - 0.19 * focus,
        -0.16 - 0.39 * enter + 0.27 * focus + 0.14 * push,
        0.19 * enter - 0.08 * push,
      ]}
      scale={1 - exit}
    >
      <group
        scale={[
          0.542 + 0.278 * enter + 0.23 * push,
          0.81 + 0.01 * enter + 0.23 * push,
          1.26 - 0.44 * enter + 0.23 * push,
        ]}
      >
        <Part
          size={[5.64, 2.95, 0.36, 0.18]}
          at={[0, 0, -0.72 * enter]}
          finish={ceramic}
        />
      </group>
      <group scale={(0.82 + 0.23 * push) * enter}>
        <group scale={step(t, 14.17, 14.87)}>
          <Part
            size={[5.61, 2.94, 0.26, 0.13]}
            at={[0, 0, -0.26]}
            finish={glass}
          />
        </group>
        <group scale={step(t, 14.23, 14.91)}>
          <Part size={[5.55, 2.86, 0.23, 0.114]} at={[0, 0, -0.024]} />
          {[ceramic, satin, glass].map((material, i) => (
            <mesh
              key={i}
              position={[-2.38 + i * 0.245, 1.106, 0.094]}
              geometry={circle}
              scale={0.078}
              material={material}
            />
          ))}
        </group>
        <group
          position={[0, 0.49, 0.31 + 0.33 * lift + 0.36 * focus]}
          scale={lift}
        >
          <Part size={[5.84, 0.66, 0.2, 0.1]} />
          <Surface file="input" width={5.7} height={0.492} />
        </group>
        <group position={[0, -0.66, 0.214]} scale={cards}>
          <Part size={[5.23, 1.06, 0.2, 0.1]} />
          <Surface file="services" width={5.12} height={0.903} />
        </group>
      </group>
    </group>
  )
}

function Page({ focus = false }) {
  return (
    <>
      <Part size={[2.36, 3.04, 0.2, 0.1]} finish={focus ? milk : satin} />
      <Part
        size={[0.57, 0.18, 0.085, 0.04]}
        at={[-0.59, 0.9, 0.115]}
        finish={ceramic}
      />
      {[1.76, 1.38, 1.76, 1.05].map((w, i) => (
        <Part
          key={i}
          size={[w, 0.12, 0.066, 0.03]}
          at={[-0.88 + w / 2, 0.37 - i * 0.39, 0.122]}
          finish={i === 1 ? ceramic : satin}
        />
      ))}
    </>
  )
}
export function Sources({ t }: { t: number }) {
  const enter = step(t, 19.8, 20.56),
    exit = step(t, 25.29, 25.98)
  const fan = step(t, 20.35, 21.62) - step(t, 22, 23.75)

  return (
    <group
      position={[-2.07, -5 * exit, 4 * (1 - enter)]}
      rotation={[
        0.16 + 0.74 * exit,
        0.31 - 0.22 * fan - 0.8 * (1 - enter),
        -0.08 + 0.14 * fan,
      ]}
      scale={1 - exit * 0.5}
    >
      {[-1, 1].map((i) => (
        <group
          key={i}
          position={[i * (0.14 + 0.85 * fan), 0.1, -0.74 - i * 0.28]}
          rotation-z={-i * (0.06 + 0.35 * fan)}
        >
          <Page />
        </group>
      ))}
      <Page focus />
      <Lens t={t} />
    </group>
  )
}

function TabKey({ t }: { t: number }) {
  const show = land(t, 26.85)
  const keyDown = pulse(t, 28.2, 28.45, 28.67) + pulse(t, 29.12, 29.36, 29.66)
  return (
    <group
      position={[-1.88, -1.06, 0.95 - 0.2 * keyDown]}
      scale={0.89 * show}
      rotation={[0.18, -0.18, -0.16]}
    >
      <Part
        size={[1.7, 1.47, 0.54, 0.26]}
        finish={satin}
        at={[0, -0.06, -0.12]}
      />
      <Part size={[1.61, 1.38, 0.48, 0.23]} at={[0, 0, 0.06]} />
      <Part
        size={[0.83, 0.085, 0.052, 0.026]}
        at={[-0.1, 0, 0.317]}
        finish={ink}
      />
      <Part
        size={[0.085, 0.67, 0.052, 0.026]}
        at={[0.5, 0, 0.317]}
        finish={ink}
      />
      {[-1, 1].map((i) => (
        <Part
          key={i}
          size={[0.425, 0.089, 0.052, 0.026]}
          at={[0.147, i * 0.137, 0.32]}
          turn={[0, 0, -i * 0.7854]}
          finish={ink}
        />
      ))}
    </group>
  )
}
export function Switches({ t }: { t: number }) {
  const enter = step(t, 25.35, 26.44),
    exit = step(t, 31.32, 32.12)
  const turn = step(t, 26, 30.72)
  return (
    <group
      position={[
        -2.26 + 4.38 * enter - 2.12 * exit,
        -0.06 + 0.06 * enter + 1.26 * exit,
        0.48 * (1 - enter),
      ]}
      rotation={[
        0.44 * enter - 0.19 * turn,
        -0.71 * enter + 0.46 * turn,
        0.34 * enter - 0.18 * turn,
      ]}
      scale={1 - exit}
    >
      <TabKey t={t} />
      {[-1, 0, 1].map((i) => {
        const join =
          i === 0
            ? 1
            : land(t, i === 1 ? 26.42 : 27.36) * (1 - step(t, 31.08, 31.7))
        const slide = step(t, 28.29 + i * 0.89, 29 + i * 0.89)
        return (
          <group
            key={i}
            position={[0.32 * i * join, i * 1.18 * join, 0]}
            scale={[
              join * (0.38 + 0.62 * enter),
              join * (0.12 + 0.88 * enter),
              join * (0.15 + 0.85 * enter),
            ]}
          >
            <Part
              size={[3.5, 1.02, 0.54, 0.27]}
              finish={i === 0 ? ceramic : i === 1 ? satin : milk}
            />
            <group
              position={[-1 * (1 - 2 * slide) * 1.16, 0, 0.29]}
              scale={land(t, 26.02)}
            >
              <mesh
                geometry={circle}
                scale={[0.434, 0.434, 0.226]}
                castShadow
                receiveShadow
                material={i === -1 ? ceramic : milk}
              />
            </group>
          </group>
        )
      })}
    </group>
  )
}
