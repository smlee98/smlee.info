"use client"

import * as React from "react"
import { FolderOpen, Pause, Play } from "lucide-react"
import { Slider as SliderPrimitive } from "radix-ui"

import styles from "./audio-player.module.css"
import {
  formatTime,
  rainSample,
  sampleDuration,
  samplePeaks,
} from "./audio-sample"
import { Button } from "./button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"

type AudioPlayerProps = {
  title?: string
  source?: Blob
  duration?: number
  peaks?: readonly number[]
  speed?: boolean
  compact?: boolean
  filePicker?: boolean
}

export function Waveform({
  peaks,
  progress = 0,
}: {
  peaks: readonly number[]
  progress?: number
}) {
  return (
    <span className={styles.wave} aria-hidden>
      {peaks.map((peak, index) => (
        <span
          key={index}
          data-played={index < progress * peaks.length || undefined}
          style={{
            height: Math.max(8, Math.min(100, Math.round(peak * 100))) + "%",
          }}
        />
      ))}
    </span>
  )
}

// Seeking to the exact end of a WAV can leave the browser waiting for data.
const endOffset = 0.001

function Playback({
  title,
  filePicker,
  source,
  duration,
  peaks,
  speed,
  compact,
}: AudioPlayerProps) {
  const audio = React.useRef<HTMLAudioElement>(null)
  const [time, setTime] = React.useState(compact ? 8 : 0)
  const [total, setTotal] = React.useState(
    duration ?? (source ? 0 : sampleDuration)
  )
  const [rate, setRate] = React.useState("1")
  const [playing, setPlaying] = React.useState(false)
  const [error, setError] = React.useState("")
  const [ready, setReady] = React.useState(false)
  const bars = peaks ?? (source ? undefined : samplePeaks)
  const fraction = total ? Math.min(1, time / total) : 0
  const showTenths = total > 0 && total < 1
  const elapsedLabel = formatTime(time, showTenths)
  const durationLabel = total ? formatTime(total, showTenths) : "–:––"

  React.useEffect(() => {
    const player = audio.current
    if (!player || compact) return
    const url = URL.createObjectURL(source ?? rainSample())
    player.src = url
    return () => {
      player.pause()
      player.removeAttribute("src")
      player.load()
      URL.revokeObjectURL(url)
    }
  }, [source, compact])

  function updateDuration(player: HTMLAudioElement) {
    if (Number.isFinite(player.duration) && player.duration > 0)
      setTotal(player.duration)
  }
  function position(player: HTMLAudioElement) {
    const current = player.currentTime
    return total > endOffset && current >= total - endOffset ? total : current
  }
  function seek(value: number) {
    const player = audio.current
    if (!player || !ready) return
    const target = Math.min(total, Math.max(0, value))
    player.currentTime =
      target === total ? Math.max(0, total - endOffset) : target
    setTime(target)
  }
  async function toggle() {
    const player = audio.current
    if (!player) return
    if (!player.paused) {
      player.pause()
      return
    }
    if (player.ended || (total > 0 && position(player) >= total)) seek(0)
    try {
      await player.play()
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") return
      setError("재생을 시작할 수 없어요. 다시 시도해 주세요.")
    }
  }
  return (
    <div
      data-slot="audio-player"
      data-compact={compact || undefined}
      className={styles.player}
      role="group"
      aria-label={title ?? "오디오 재생"}
    >
      {title && <strong className={styles.title}>{title}</strong>}
      <div className={styles.row}>
        <Button
          type="button"
          variant="fill"
          size="icon"
          disabled={!!error && !ready}
          aria-label={playing ? "일시정지" : "재생"}
          onClick={() => {
            setError("")
            void toggle()
          }}
        >
          {playing ? (
            <Pause fill="currentColor" aria-hidden />
          ) : (
            <Play fill="currentColor" aria-hidden />
          )}
        </Button>
        <div className={styles.timeline}>
          <SliderPrimitive.Root
            className={styles.seek}
            data-slot="slider"
            min={0}
            max={total || 1}
            value={[Math.min(time, total)]}
            step={0.1}
            disabled={!compact && (!ready || !total)}
            onValueChange={([next]) => seek(next)}
          >
            <SliderPrimitive.Track
              className={styles.track}
              data-slot="slider-track"
            >
              {bars ? (
                <Waveform peaks={bars} progress={fraction} />
              ) : (
                <SliderPrimitive.Range
                  className={styles.range}
                  data-slot="slider-range"
                />
              )}
            </SliderPrimitive.Track>
            <SliderPrimitive.Thumb
              className={styles.thumb}
              data-slot="slider-thumb"
              aria-label="재생 위치"
              aria-valuetext={elapsedLabel + " / " + durationLabel}
              onKeyDown={(event) => {
                const player = audio.current
                if (!player || !ready) return

                // Playback can advance before the next timeupdate reaches React.
                let target: number
                switch (event.key) {
                  case "Home":
                    target = 0
                    break
                  case "End":
                    target = total
                    break
                  case "ArrowDown":
                  case "ArrowLeft":
                    target = position(player) - 1
                    break
                  case "ArrowUp":
                  case "ArrowRight":
                    target = position(player) + 1
                    break
                  default:
                    return
                }
                event.preventDefault()
                seek(target)
              }}
            />
          </SliderPrimitive.Root>
          <div className={styles.times}>
            <span>{elapsedLabel}</span>
            <span>{durationLabel}</span>
          </div>
        </div>
        {speed && (
          <Select
            value={rate}
            onValueChange={(next) => {
              setRate(next)
              if (audio.current) audio.current.playbackRate = Number(next)
            }}
          >
            <SelectTrigger aria-label="재생 속도" className={styles.speed}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              {["0.5", "0.75", "1", "1.25", "1.5", "2"].map((value) => (
                <SelectItem key={value} value={value}>
                  {value}×
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      {error && (
        <span className={styles.error} role="alert">
          {error}
        </span>
      )}
      {!compact && (
        <audio
          ref={audio}
          preload="metadata"
          onLoadedMetadata={(event) => {
            setReady(true)
            updateDuration(event.currentTarget)
          }}
          onDurationChange={(event) => updateDuration(event.currentTarget)}
          onTimeUpdate={(event) => setTime(position(event.currentTarget))}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setTime(total)
            setPlaying(false)
          }}
          onError={() => {
            setReady(false)
            setPlaying(false)
            setError(
              filePicker
                ? "이 파일은 재생할 수 없어요."
                : "오디오를 재생할 수 없어요. 다시 시도해 주세요."
            )
          }}
        />
      )}
    </div>
  )
}

function LocalAudio() {
  const input = React.useRef<HTMLInputElement>(null)
  const [file, setFile] = React.useState<File>()
  const [version, setVersion] = React.useState(0)
  return (
    <div className={styles.local}>
      {file && (
        <Playback
          key={version}
          title={file.name}
          source={file}
          speed
          filePicker
        />
      )}
      <input
        ref={input}
        type="file"
        accept="audio/*"
        hidden
        onChange={(event) => {
          const selected = event.currentTarget.files?.[0]
          if (!selected) return
          setFile(selected)
          setVersion((n) => n + 1)
          event.currentTarget.value = ""
        }}
      />
      <Button
        type="button"
        variant="weak"
        color="dark"
        size="sm"
        onClick={() => input.current?.click()}
      >
        <FolderOpen size={16} aria-hidden />
        {file ? "다른 파일 선택" : "오디오 파일 선택"}
      </Button>
    </div>
  )
}

export function AudioPlayer(props: AudioPlayerProps) {
  return props.filePicker ? <LocalAudio /> : <Playback {...props} />
}
