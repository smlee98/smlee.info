"use client"

import { useMemo } from "react"

import { AudioPlayer } from "@/components/ui/audio-player"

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
export default function Example() {
  const source = useMemo(() => makeTrack(), [])
  return (
    <AudioPlayer
      className="max-w-lg"
      title="리듬 스케치"
      description="합성 오디오 · 12초"
      samples={samples}
      src={source}
    />
  )
}
