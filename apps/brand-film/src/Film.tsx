import { useLayoutEffect, useRef } from "react"
import {
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion"

import { paint } from "./stage"

async function loadMark(name: string) {
  const image = new Image()
  image.src = staticFile(name + ".png")
  await image.decode()
  return image
}
async function loadAssets() {
  const face = new FontFace(
    "Film",
    "url(" + staticFile("pretendard.woff2") + ")",
    { weight: "100 900" }
  )
  const [font, upper, lower] = await Promise.all([
    face.load(),
    loadMark("upper"),
    loadMark("lower"),
  ])
  document.fonts.add(font)
  return { upper, lower }
}
let ready: ReturnType<typeof loadAssets> | undefined
export function Film() {
  const frame = useCurrentFrame()
  const { fps, width, height } = useVideoConfig()
  const ref = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const handle = delayRender("V3 artwork")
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
