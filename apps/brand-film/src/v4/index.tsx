import { useLayoutEffect, useRef } from "react"
import {
  cancelRender,
  Composition,
  continueRender,
  delayRender,
  getInputProps,
  registerRoot,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion"

import { durationSec, master } from "../timeline.json"
import type { Artwork } from "./art"
import { paint } from "./stage"

async function loadPlate(name: string) {
  const image = new Image()
  image.src = staticFile(name + ".png")
  await image.decode()
  return image
}

const studioNames = [
  "sphere",
  "check",
  "page",
  "report",
  "target",
  "waiting",
  "wave",
  "write",
  "search",
  "nodes",
  "reply",
  "picked",
  "shell",
  "cited",
  "page0",
  "page2",
  "pending",
  "done",
  "enter",
  "repeat",
  "excerpt",
  "blank",
  "ivory",
  "handle",
  "socket",
  "key",
  ...Array.from({ length: 11 }, (_, i) => "switch" + i),
  ...["report", "write", "search", "wave", "nodes"].flatMap((name) =>
    Array.from({ length: 6 }, (_, i) => name + "-" + (i + 1))
  ),
]
async function loadAssets(): Promise<Artwork> {
  const face = new FontFace(
    "Film",
    "url(" + staticFile("v4/pretendard.woff2") + ")",
    { weight: "100 900" }
  )
  if (getInputProps().edition === "v5") {
    const [font, upper, lower, ...images] = await Promise.all([
      face.load(),
      loadPlate("v4/upper"),
      loadPlate("v4/lower"),
      ...studioNames.map((name) => loadPlate("v5/" + name)),
    ])
    document.fonts.add(font)
    const studio = Object.fromEntries(
      studioNames.map((name, i) => [name, images[i]])
    )
    return {
      upper,
      lower,
      studio,
      sphere: studio.sphere,
      porcelain: studio.pending,
      tile: studio.blank,
      ivory: studio.ivory,
      target: studio.target,
    }
  }
  const [font, upper, lower, sphere, porcelain, tile, ivory, target] =
    await Promise.all([
      face.load(),
      loadPlate("v4/upper"),
      loadPlate("v4/lower"),
      loadPlate("v4/sphere"),
      loadPlate("v4/porcelain"),
      loadPlate("v4/tile"),
      loadPlate("v4/ivory"),
      loadPlate("v4/target"),
    ])
  document.fonts.add(font)
  return { upper, lower, sphere, porcelain, tile, ivory, target }
}
let ready: ReturnType<typeof loadAssets> | undefined
export function Film() {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const handle = delayRender("Brand film artwork")
    let live = true
    ready ??= loadAssets()
    ready
      .then((assets) => {
        if (live) {
          const ctx = ref.current!.getContext("2d", { alpha: false })!
          ctx.setTransform(width / 1920, 0, 0, height / 1080, 0, 0)
          ctx.imageSmoothingQuality = "high"
          paint(ctx, frame / fps, assets)
        }
        continueRender(handle)
      })
      .catch(cancelRender)
    return () => {
      live = false
    }
  }, [frame, fps, width, height])
  return <canvas ref={ref} width={width} height={height} />
}
function Root() {
  return (
    <>
      {[
        { id: "Draft", width: 960, height: 540, fps: master.fallbackFps },
        {
          id: "Master",
          width: master.width,
          height: master.height,
          fps: master.fallbackFps,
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
