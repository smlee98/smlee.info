// Adapted from src/components/ui/audio-player.tsx
"use client"

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { Pause, Play } from "lucide-react"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { AudioPlayerProps } from "./props"

import "./style.css"

const clamp = (value: number, min: number, max: number) =>
  Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : min
function formatTime(seconds: number) {
  const n = Math.floor(clamp(seconds, 0, Number.MAX_SAFE_INTEGER))
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0")
}
type WaveformProps = {
  samples: readonly number[]
  value?: number
  max?: number
  onSeek?: (time: number) => void
  label?: string
  formatValue?: (value: number) => string
  step?: number
}
function Waveform({
  samples,
  value = 0,
  max = 1,
  onSeek,
  step = 0.01,
  label = "재생 위치",
  formatValue = formatTime,
  className,
  ...props
}: ComponentProps<"div"> & WaveformProps) {
  const range = Number.isFinite(max) && max > 0 ? max : 0
  const position = clamp(value, 0, range)
  const played = range ? position / range : 0
  const n = Math.min(samples.length, 160)
  const cursor = played * n * 3
  // Do not round the playhead to a seek step during continuous playback.
  const increment = Number.isFinite(step) && step > 0 ? step : 0.01
  const clip = useId()
  const [preview, setPreview] = useState<number>()
  const path = useMemo(
    () =>
      Array.from({ length: n }, (_, i) => {
        const intensity = clamp(
          samples[Math.floor((i * samples.length) / n)],
          0,
          1
        )
        const h = 1.5 + intensity * 20
        return (
          "M" +
          (i * 3 + 1.5) +
          " " +
          ((24 - h) / 2).toFixed(2) +
          "v" +
          h.toFixed(2)
        )
      }).join(" "),
    [samples, n]
  )
  return (
    <div className={className} data-slot="waveform" dir="ltr" {...props}>
      {n ? (
        <svg
          aria-hidden="true"

          viewBox={"0 0 " + n * 3 + " 24"}
          preserveAspectRatio="none"
        >
          <defs>
            <clipPath id={clip}>
              <rect x="0" y="0" width={cursor} height="24" />
            </clipPath>
          </defs>
          <path
            d={path}

            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d={path}
            clipPath={"url(#" + clip + ")"}

            strokeWidth="1.55"
            strokeLinecap="round"
          />
          {range > 0 && (
            <line
              data-slot="waveform-playhead"
              x1={cursor}
              x2={cursor}
              y1="-2"
              y2="26"
              vectorEffect="non-scaling-stroke"
              strokeWidth="2"
              strokeLinecap="round"
            />
          )}
        </svg>
      ) : (
        <span aria-hidden="true" />
      )}
      {onSeek && preview !== undefined && range > 0 && (
        <span
          data-slot="seek-preview"
          aria-hidden

          style={{
            left: "clamp(1.25rem," + 100 * preview + "%,100% - 1.25rem)",
          }}
        >
          {formatValue(range * preview)}
        </span>
      )}
      {onSeek && (
        <input
          type="range"
          aria-label={label}
          aria-valuetext={formatValue(position)}
          value={position}
          min={0}
          max={range || 1}
          step="any"
          disabled={!range}
          onPointerMove={(e) => {
            const box = e.currentTarget.getBoundingClientRect()
            setPreview(clamp((e.clientX - box.left) / box.width, 0, 1))
          }}
          onPointerLeave={() => setPreview(undefined)}
          onPointerCancel={() => setPreview(undefined)}
          onPointerUp={(e) => {
            if (e.pointerType === "touch") setPreview(undefined)
          }}
          onKeyDown={(event) => {
            setPreview(undefined)
            if (event.altKey || event.ctrlKey || event.metaKey) return
            const direction =
              event.key === "ArrowRight" || event.key === "ArrowUp"
                ? 1
                : event.key === "ArrowLeft" || event.key === "ArrowDown"
                  ? -1
                  : 0
            if (!direction) return
            event.preventDefault()
            onSeek(clamp(position + direction * increment, 0, range))
          }}
          onBlur={() => setPreview(undefined)}
          onChange={(e) => {
            const value = e.currentTarget.valueAsNumber
            onSeek(
              value >= range
                ? range
                : clamp(Math.round(value / increment) * increment, 0, range)
            )
          }}
        />
      )}
    </div>
  )
}
export { Waveform, formatTime }

export function AudioPlayer({
  src,
  duration,
  position,
  peaks,
  playing,
  onToggle,
  onSeek,
}: AudioPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null)
  useEffect(() => {
    const el = audio.current
    if (!el) return
    if (playing) void el.play().catch(() => {})
    else el.pause()
  }, [playing, src])
  useEffect(() => {
    if (audio.current && Math.abs(audio.current.currentTime - position) > 0.25)
      audio.current.currentTime = position
  }, [position, src])
  return (
    <div className="smlee-audio-player">
      {src && (
        <audio
          ref={audio}
          src={src}
          onLoadedMetadata={(e) => {
            e.currentTarget.currentTime = position
          }}
          onTimeUpdate={(e) => onSeek(e.currentTarget.currentTime)}
          onEnded={onToggle}
        />
      )}
      <Action
        variant="icon"
        aria-label={playing ? "일시정지" : "재생"}
        onClick={onToggle}
      >
        {playing ? <Pause /> : <Play />}
      </Action>
      <Waveform
        className="smlee-audio-player-track"
        samples={peaks}
        value={position}
        max={duration}
        step={5}
        onSeek={onSeek}
      />
      <span>
        {formatTime(position)} / {formatTime(duration)}
      </span>
    </div>
  )
}
