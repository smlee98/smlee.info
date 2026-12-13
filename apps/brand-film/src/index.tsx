import { Composition, registerRoot } from "remotion"

import { Film } from "./Film"
import { durationSec, master } from "./timeline.json"

function Root() {
  return (
    <>
      {[
        { id: "Draft", width: 960, height: 540, fps: master.fallbackFps },
        {
          id: "Master",
          width: master.width,
          height: master.height,
          fps: master.preferredFps,
        },
      ].map((config) => (
        <Composition
          key={config.id}
          {...config}
          component={Film}
          durationInFrames={durationSec * config.fps}
        />
      ))}
    </>
  )
}
registerRoot(Root)
