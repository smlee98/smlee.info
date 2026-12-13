import { ThreeCanvas } from "@remotion/three"
import { Composition, registerRoot, useVideoConfig } from "remotion"

import { Film } from "./Film"
import { Studio, Study } from "./studio"

function ObjectStudy({ variant }: { variant: number }) {
  const { width, height } = useVideoConfig()
  return (
    <ThreeCanvas
      width={width}
      height={height}
      shadows="percentage"
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ position: [0, 0, 12], fov: 27 }}
    >
      <Studio />
      <Study variant={variant} />
    </ThreeCanvas>
  )
}
function Root() {
  return (
    <>
      <Composition
        id="Study"
        component={ObjectStudy}
        defaultProps={{ variant: 0 }}
        width={1920}
        height={1080}
        durationInFrames={1}
        fps={30}
      />
      <Composition
        id="Preview"
        component={Film}
        width={1920}
        height={1080}
        durationInFrames={1200}
        fps={30}
      />
      <Composition
        id="Animatic"
        component={Film}
        width={768}
        height={432}
        durationInFrames={480}
        fps={12}
      />
      <Composition
        id="Master"
        component={Film}
        width={3840}
        height={2160}
        durationInFrames={2400}
        fps={60}
      />
    </>
  )
}
registerRoot(Root)
