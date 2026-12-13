import { useEffect, useState } from "react"
import { ThreeCanvas } from "@remotion/three"
import {
  AbsoluteFill,
  Audio,
  cancelRender,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion"

import { Stage } from "./choreography"
import type { Phrase } from "./content"
import { titles } from "./content"
import { land, step } from "./motion"
import { Studio } from "./studio"

function Font() {
  const [handle] = useState(() => delayRender("Pretendard Variable"))
  useEffect(() => {
    const face = new FontFace(
      "Film",
      "url(" + staticFile("pretendard.woff2") + ")",
      { weight: "100 900" }
    )
    face
      .load()
      .then(() => {
        document.fonts.add(face)
        continueRender(handle)
      })
      .catch(cancelRender)
  }, [handle])
  return null
}
function Line({
  phrase,
  t,
  exit,
}: {
  phrase: Phrase
  t: number
  exit: number
}) {
  const {
    text,
    x,
    y,
    size,
    weight = 735,
    color = "#172232",
    delay = 0,
  } = phrase
  const local = t - delay
  if (local < 0) return null
  const appear = land(local, 0)
  const centered = x === "center"
  const display = size >= 150
  const offset = (1 - appear) * (display ? 0.72 : 0.43) - 0.54 * exit
  return (
    <div
      style={{
        position: "absolute",
        left: centered ? 0 : x,
        top: y,
        width: centered ? 1920 : undefined,
        textAlign: centered ? "center" : "left",
        color,
        fontSize: size,
        fontWeight: weight,
        whiteSpace: "pre",
        lineHeight: 1.18,
        letterSpacing: size < 60 ? "-.027em" : "-.056em",
        opacity: (1 - exit) * step(local, 0, 0.23),
        overflow: "hidden",
        paddingRight: 8,
      }}
    >
      <div
        style={{
          transform:
            "translateY(" +
            offset +
            "em) scale(" +
            (1 + (display ? 0.055 : 0) * (1 - appear)) +
            ")",
          transformOrigin: "left center",
        }}
      >
        {text}
      </div>
    </div>
  )
}
function Typography({ t }: { t: number }) {
  const title = titles.find(({ from, until }) => t >= from && t < until)
  if (!title) return null
  const exit = step(t, title.until - 0.34, title.until)
  return title.lines.map((phrase) => (
    <Line key={phrase.text} phrase={phrase} t={t - title.from} exit={exit} />
  ))
}

export function Film() {
  const frame = useCurrentFrame()
  const { width, height, fps } = useVideoConfig()
  const t = Math.min(frame / fps, 38)
  const night = step(t, 19.86, 20.08) - step(t, 25.69, 26.18)
  return (
    <AbsoluteFill style={{ fontFamily: "Film" }}>
      <Font />
      <Audio src={staticFile("score.wav")} />
      <ThreeCanvas
        width={width}
        height={height}
        shadows="percentage"
        gl={{ antialias: true, preserveDrawingBuffer: true }}
        camera={{ position: [0, 0, 12], fov: 27 }}
      >
        <Studio night={night} phase={Math.sin(t * 0.55)} />
        <Stage t={t} night={night} />
      </ThreeCanvas>
      <div
        style={{
          position: "absolute",
          width: 1920,
          height: 1080,
          transformOrigin: "top left",
          transform: "scale(" + width / 1920 + ")",
        }}
      >
        <Typography t={t} />
      </div>
    </AbsoluteFill>
  )
}
