"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { useInView, usePageInView } from "motion/react"

import { AudioPlayer, formatTime, Waveform } from "@/components/ui/audio-player"
import { Button } from "@/components/sml/button"

const sampleRate = 8000,
  length = sampleRate * 12
const envelope = (i: number) =>
  Math.exp(-((i % 1.2) * 2.5)) * (0.55 + 0.45 * Math.sin(i * 8) ** 2)
const samples = Array.from(
  { length: 64 },
  (_, i) => 0.07 + envelope((i / 64) * 12) * 0.9
)
function makeTrack() {
  const bytes = new Uint8Array(length + 44),
    view = new DataView(bytes.buffer)
  for (const [offset, chunk] of [
    [0, "RIFF"],
    [8, "WAVEfmt "],
    [36, "data"],
  ] as const)
    for (let i = 0; i < chunk.length; i++)
      bytes[offset + i] = chunk.charCodeAt(i)
  view.setUint32(4, length + 36, true)
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  view.setUint32(40, length, true)
  const notes = [
    261.63, 329.63, 392, 440, 392, 329.63, 293.66, 349.23, 329.63, 261.63,
  ]
  for (let i = 0; i < length; i++) {
    const time = i / sampleRate,
      f = notes[Math.floor(time / 1.2)]
    const gain =
      envelope(time) * Math.min(1, (time % 1.2) * 35, (1.2 - (time % 1.2)) * 20)
    bytes[44 + i] =
      128 +
      Math.round(
        (Math.sin(2 * Math.PI * f * time) +
          0.18 * Math.sin(4 * Math.PI * f * time)) *
          35 *
          gain
      )
  }
  let data = ""
  for (let i = 0; i < bytes.length; i += 4096)
    data += String.fromCharCode(...bytes.subarray(i, i + 4096))
  return "data:audio/wav;base64," + btoa(data)
}
export function Track({
  initial = "player",
}: { initial?: "player" | "wave" } = {}) {
  const preview = useRef<number>(undefined)
  const [pending, setPending] = useState<number>()
  function commit() {
    const target = preview.current
    if (target === undefined) return
    const audio = surface.current?.querySelector("audio")
    if (audio) audio.currentTime = target
    else setPlayback((previous) => ({ ...previous, time: target }))
    preview.current = undefined
    setPending(undefined)
  }
  const surface = useRef<HTMLDivElement>(null)
  const ref = surface
  const visible = useInView(ref)
  const foreground = usePageInView()
  const [{ time, playing }, setPlayback] = useState({ time: 4, playing: false })
  useEffect(() => {
    if (!visible || !foreground || !playing) return
    let last = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const elapsed = (now - last) / 1000
      last = now
      setPlayback((previous) => {
        if (!previous.playing) return previous
        const time = Math.min(12, previous.time + elapsed)
        return { time, playing: time < 12 }
      })
    }, 60)
    return () => window.clearInterval(id)
  }, [foreground, playing, visible])

  const source = useMemo(() => makeTrack(), [])
  return (
    <div
      ref={surface}
      className="grid w-full max-w-lg gap-3"
      onPointerDownCapture={(event) => {
        if (
          !(event.target instanceof HTMLInputElement) ||
          event.target.type !== "range"
        )
          return
        const node = event.target
        node.setPointerCapture(event.pointerId)
        const box = node.getBoundingClientRect()
        preview.current = Math.min(
          12,
          Math.max(0, ((event.clientX - box.left) / box.width) * 12)
        )
        setPending(preview.current)
      }}
      onPointerMoveCapture={(event) => {
        if (
          preview.current === undefined ||
          !(event.target instanceof HTMLInputElement)
        )
          return
        const box = event.target.getBoundingClientRect()
        preview.current = Math.min(
          12,
          Math.max(0, ((event.clientX - box.left) / box.width) * 12)
        )
        setPending(preview.current)
      }}
      onPointerUpCapture={commit}
      onPointerCancelCapture={() => {
        preview.current = undefined
        setPending(undefined)
      }}
      onChangeCapture={(event) => {
        if (
          preview.current !== undefined &&
          event.target instanceof HTMLInputElement
        )
          event.stopPropagation()
      }}
    >
      {pending !== undefined && (
        <output className="text-sm tabular-nums">
          {formatTime(pending)} / 0:12
        </output>
      )}
      {initial === "player" ? (
        <AudioPlayer
          className="max-w-lg [&_[data-slot=waveform]]:min-h-12"
          title="리듬 스케치"
          description="합성 오디오 · 12초"
          samples={samples}
          src={source}
        />
      ) : (
        <div
          className="w-full max-w-sm space-y-2"
          data-preview-playing={playing ? "" : undefined}
        >
          <Waveform
            samples={samples}
            max={12}
            value={time}
            step={0.25}
            onSeek={(time) =>
              setPlayback({ time, playing: playing && time < 12 })
            }
          />
          <div className="flex items-center justify-between gap-2">
            <Button
              size="icon-lg"
              variant="ghost"
              aria-label={playing ? "파형 일시 정지" : "파형 재생"}
              onClick={() =>
                setPlayback({ playing: !playing, time: time === 12 ? 0 : time })
              }
            >
              {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
            </Button>
            <p className="text-right text-sm text-muted-foreground tabular-nums">
              {formatTime(time)} / 0:12
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
