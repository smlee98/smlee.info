"use client"

import { useState } from "react"

import { formatTime, Waveform } from "@/components/ui/audio-player"

const samples = Array.from(
  { length: 56 },
  (_, i) => Math.abs(Math.sin(i * 1.6) * Math.cos(i * 0.236)) * 0.9 + 0.08
)
export default function Example() {
  const [time, setTime] = useState(4)
  return (
    <div className="w-full max-w-sm space-y-2">
      <Waveform
        samples={samples}
        max={12}
        value={time}
        step={0.25}
        onSeek={setTime}
      />
      <p className="text-right text-xs text-muted-foreground tabular-nums">
        {formatTime(time)} / 0:12
      </p>
    </div>
  )
}
