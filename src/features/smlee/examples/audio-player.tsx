"use client"

import { useEffect, useState } from "react"

import { AudioPlayer } from "@/features/smlee/components/audio-player"
import { ActionButton } from "@/features/smlee/components/button"

// Local PCM sound of moving water. The sample contains no voice recording.
function waterSample() {
  const rate = 8000
  const count = rate * 90
  const bytes = new ArrayBuffer(44 + count * 2)
  const header = new DataView(bytes)
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++)
      header.setUint8(offset + i, text.charCodeAt(i))
  }
  write(0, "RIFF")
  header.setUint32(4, bytes.byteLength - 8, true)
  write(8, "WAVEfmt ")
  header.setUint32(16, 16, true)
  header.setUint16(20, 1, true)
  header.setUint16(22, 1, true)
  header.setUint32(24, rate, true)
  header.setUint32(28, rate * 2, true)
  header.setUint16(32, 2, true)
  header.setUint16(34, 16, true)
  write(36, "data")
  header.setUint32(40, count * 2, true)
  const pcm = new Int16Array(bytes, 44)
  let filtered = 0
  for (let i = 0; i < count; i++) {
    filtered = filtered * 0.92 + (Math.random() - 0.5) * 0.08
    const t = i / rate
    const envelope =
      0.18 + 0.75 * Math.abs(Math.sin(t * 0.38) * Math.cos(t * 0.09))
    pcm[i] = filtered * envelope * 14000
  }
  return URL.createObjectURL(new Blob([bytes], { type: "audio/wav" }))
}

export default function Example({ sample }: { sample: string }) {
  const [position, set] = useState(0),
    [playing, toggle] = useState(false),
    [src, setSource] = useState("")
  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src)
    }
  }, [src])
  return (
    <div className="smlee-stack">
      <strong>정원의 물소리 · 90초</strong>
      <AudioPlayer
        src={src}
        duration={90}
        position={position}
        playing={playing}
        onToggle={() => {
          if (!src) setSource(waterSample())
          if (position >= 90) set(0)
          toggle(!playing)
        }}
        onSeek={set}
        peaks={Array.from({ length: 64 }, (_, i) =>
          sample === "waveform"
            ? Number(
                (
                  0.18 +
                  0.75 * Math.abs(Math.sin(i * 0.54) * Math.cos(i * 0.13))
                ).toFixed(3)
              )
            : 0.14
        )}
      />
      <ActionButton variant="secondary" onClick={() => set(30)}>
        30초부터 듣기
      </ActionButton>
    </div>
  )
}
