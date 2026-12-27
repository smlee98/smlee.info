"use client"

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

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
    <div
      className={cn(
        "relative flex h-10 min-w-0 items-center rounded-full border border-transparent bg-muted/70 px-2.5 focus-within:ring-2 focus-within:ring-ring",
        className
      )}
      data-slot="waveform"
      dir="ltr"
      {...props}
    >
      {n ? (
        <svg
          aria-hidden="true"
          className="h-6 w-full overflow-visible"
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
            className="stroke-foreground/50 dark:stroke-foreground/45 forced-colors:stroke-[GrayText]"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
          <path
            d={path}
            clipPath={"url(#" + clip + ")"}
            className="stroke-[var(--ui-mark,var(--ui-solid,var(--primary)))] forced-colors:stroke-[Highlight]"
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
              className="stroke-[var(--ui-mark,var(--ui-solid,var(--primary)))] forced-colors:stroke-[ButtonText]"
            />
          )}
        </svg>
      ) : (
        <span aria-hidden="true" className="h-px w-full bg-border" />
      )}
      {onSeek && preview !== undefined && range > 0 && (
        <span
          data-slot="seek-preview"
          aria-hidden
          className="pointer-events-none absolute -top-6 z-10 -translate-x-1/2 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] text-background tabular-nums"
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
          className="absolute inset-x-2.5 inset-y-0 h-full w-[calc(100%-1.25rem)] cursor-pointer appearance-none opacity-0 disabled:cursor-default [&::-moz-range-thumb]:size-0 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-0 [&::-webkit-slider-thumb]:appearance-none"
        />
      )}
    </div>
  )
}

function AudioPlayer({
  src,
  title,
  description,
  samples,
  className,
  ...props
}: ComponentProps<"section"> & {
  src: string
  title: string
  description?: string
  samples: readonly number[]
}) {
  return (
    <AudioPlayerTrack
      key={src}
      src={src}
      title={title}
      description={description}
      samples={samples}
      className={className}
      {...props}
    />
  )
}

function AudioPlayerTrack({
  src,
  title,
  description,
  samples,
  className,
  ...props
}: ComponentProps<typeof AudioPlayer>) {
  const audio = useRef<HTMLAudioElement>(null)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [failure, setFailure] = useState(false)
  const [rate, setRate] = useState(1)
  useEffect(() => {
    const element = audio.current
    if (!element || !playing) return
    let frame = 0,
      last = -Infinity
    const sync = (now: number) => {
      if (!element.paused && now - last >= 40) {
        setCurrent(element.currentTime)
        last = now
      }
      frame = requestAnimationFrame(sync)
    }
    frame = requestAnimationFrame(sync)
    return () => cancelAnimationFrame(frame)
  }, [playing])
  const attachAudio = useCallback((element: HTMLAudioElement | null) => {
    audio.current = element
    // Preloaded/cached metadata may resolve before React hydrates the audio element.
    if (element) {
      setDuration(clamp(element.duration, 0, Number.MAX_SAFE_INTEGER))
      setFailure(Boolean(element.error))
    }
  }, [])
  const play = async () => {
    const el = audio.current
    if (!el) return
    if (!el.paused) {
      el.pause()
      return
    }
    try {
      setFailure(false)
      await el.play()
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        setFailure(true)
    }
  }
  return (
    <section
      data-slot="audio-player"
      aria-label={title}
      className={cn(
        "w-full min-w-0 rounded-2xl border border-border/70 bg-card p-3",
        className
      )}
      {...props}
    >
      <audio
        ref={attachAudio}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={(e) => {
          setPlaying(false)
          setCurrent(e.currentTarget.currentTime)
        }}
        onEnded={(e) => {
          setPlaying(false)
          setCurrent(e.currentTarget.currentTime)
        }}
        onError={() => {
          setFailure(true)
          setPlaying(false)
        }}
        onDurationChange={(e) =>
          setDuration(
            clamp(e.currentTarget.duration, 0, Number.MAX_SAFE_INTEGER)
          )
        }
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onVolumeChange={(e) => setMuted(e.currentTarget.muted)}
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <div className="min-w-0">
          <p className="text-sm font-semibold wrap-anywhere">{title}</p>
          {description && (
            <p className="text-xs wrap-anywhere text-muted-foreground">
              {description}
            </p>
          )}
        </div>
      </div>
      <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-2">
        <Button
          type="button"
          size="icon-sm"
          aria-label={playing ? "일시정지" : "재생"}
          onClick={() => void play()}
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <span className="me-auto text-xs whitespace-nowrap text-muted-foreground tabular-nums">
          {formatTime(current)} / {formatTime(duration)}
        </span>
        <Waveform
          samples={samples}
          max={duration}
          value={current}
          onSeek={(t) => {
            if (audio.current) {
              audio.current.currentTime = t
              setCurrent(t)
            }
          }}
          className="order-last w-full min-w-20"
        />
        <Button
          type="button"
          size="xs"
          variant="tertiary"
          aria-label={"재생 속도 " + rate + "배. 변경"}
          onClick={() => {
            const speeds = [1, 1.25, 1.5, 2]
            const next = speeds[(speeds.indexOf(rate) + 1) % speeds.length]
            if (audio.current) {
              audio.current.playbackRate = next
              setRate(next)
            }
          }}
        >
          {rate}×
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={muted ? "소리 켜기" : "음소거"}
          onClick={() => {
            if (audio.current) audio.current.muted = !audio.current.muted
          }}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </Button>
      </div>
      {failure && (
        <p role="status" className="mt-2 text-xs text-destructive">
          오디오를 재생하지 못했어요.
        </p>
      )}
    </section>
  )
}

export { AudioPlayer, Waveform, formatTime }
