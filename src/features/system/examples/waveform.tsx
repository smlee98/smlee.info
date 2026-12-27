"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { useInView, usePageInView } from "motion/react"

import { formatTime, Waveform } from "@/components/ui/audio-player"
import { Button } from "@/components/ui/button"

const samples = Array.from(
  { length: 56 },
  (_, i) => Math.abs(Math.sin(i * 1.6) * Math.cos(i * 0.236)) * 0.9 + 0.08
)
export default function Example() {
  const ref = useRef<HTMLDivElement>(null)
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
  return (
    <div
      ref={ref}
      className="w-full max-w-sm space-y-2"
      data-preview-playing={playing ? "" : undefined}
    >
      <Waveform
        samples={samples}
        max={12}
        value={time}
        step={0.25}
        onSeek={(time) => setPlayback({ time, playing: playing && time < 12 })}
      />
      <div className="flex items-center justify-between gap-2">
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={playing ? "파형 일시 정지" : "파형 재생"}
          onClick={() =>
            setPlayback({ playing: !playing, time: time === 12 ? 0 : time })
          }
        >
          {playing ? <Pause aria-hidden /> : <Play aria-hidden />}
        </Button>
        <p className="text-right text-xs text-muted-foreground tabular-nums">
          {formatTime(time)} / 0:12
        </p>
      </div>
    </div>
  )
}
