"use client"

import { useEffect, useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { VoiceVisualizer } from "@/components/ui/voice-input"

export default function Example() {
  const region = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const inView = useInView(region)
  const pageInView = usePageInView()
  const [running, setRunning] = useState(false)
  const [frames, setFrames] = useState(0)
  useEffect(() => {
    if (!running || !inView || !pageInView) return
    const id = window.setInterval(() => {
      setFrames(++frame.current)
      if (frame.current === 64) setRunning(false)
    }, 125)
    return () => window.clearInterval(id)
  }, [inView, pageInView, running])
  return (
    <div ref={region} className="grid justify-items-center gap-2">
      <p className="text-xs text-muted-foreground">
        마이크 없이 샘플 파형을 확인해요.
      </p>
      <VoiceVisualizer
        level={running ? Math.abs(Math.sin(frames / 4)) * 0.9 : 0}
        seconds={frames / 8}
        status={running ? "recording" : "idle"}
      />
      <Button
        type="button"
        variant="secondary"
        size="xs"
        onClick={() => {
          if (!running) {
            frame.current = 0
            setFrames(0)
          }
          setRunning(!running)
        }}
      >
        {running ? "샘플 중지" : "샘플 신호 재생"}
      </Button>
    </div>
  )
}
