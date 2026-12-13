import { ThreeCanvas } from "@remotion/three"
import { Composition, registerRoot } from "remotion"

import { Mark, Studio } from "./studio"

type MarkProps = { layer?: "upper" | "lower" }

const SIZE = 1200
const FRUSTUM = 2.74

function MarkPlate({ layer }: MarkProps) {
  return (
    <ThreeCanvas
      width={SIZE}
      height={SIZE}
      orthographic
      gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
      camera={{
        position: [0, 0, 12],
        left: -FRUSTUM,
        right: FRUSTUM,
        top: FRUSTUM,
        bottom: -FRUSTUM,
      }}
    >
      <Studio />
      <group position={[0.03, 0.024, 0]} rotation={[0.28, -0.38, 0.18]}>
        <Mark layer={layer} />
      </group>
    </ThreeCanvas>
  )
}

function Root() {
  return (
    <>
      <Composition
        id="LogoUpper"
        component={MarkPlate}
        defaultProps={{ layer: "upper" as const }}
        width={SIZE}
        height={SIZE}
        durationInFrames={1}
        fps={30}
      />
      <Composition
        id="LogoLower"
        component={MarkPlate}
        defaultProps={{ layer: "lower" as const }}
        width={SIZE}
        height={SIZE}
        durationInFrames={1}
        fps={30}
      />
      <Composition
        id="LogoWhole"
        component={MarkPlate}
        width={SIZE}
        height={SIZE}
        durationInFrames={1}
        fps={30}
      />
    </>
  )
}

registerRoot(Root)
