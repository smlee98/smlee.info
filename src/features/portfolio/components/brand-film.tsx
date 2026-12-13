"use client"

import { useEffect, useRef, useState } from "react"
import {
  DownloadIcon,
  MaximizeIcon,
  MinimizeIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react"
import { toast } from "sonner"

import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import { Panel } from "@/features/portfolio/components/panel"
import { BRAND_FILM } from "@/features/portfolio/data/brand-film"

const AUTOPLAY_VISIBLE_RATIO = 0.35

export function BrandFilm() {
  const frameRef = useRef<HTMLElement>(null)
  const [ready, setReady] = useState(false)
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const reducedData = useMediaQuery("(prefers-reduced-data: reduce)")

  useEffect(() => {
    const frame = frameRef.current
    const { connection } = navigator as Navigator & {
      connection?: { saveData?: boolean }
    }
    if (
      !frame ||
      connection?.saveData ||
      typeof IntersectionObserver === "undefined"
    )
      return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry && entry.intersectionRatio >= AUTOPLAY_VISIBLE_RATIO) {
          setReady(true)
          observer.disconnect()
        }
      },
      { threshold: AUTOPLAY_VISIBLE_RATIO }
    )
    observer.observe(frame)
    return () => observer.disconnect()
  }, [])

  return (
    <Panel
      id="brand-film"
      ref={frameRef}
      aria-label={BRAND_FILM.title}
      className="bg-muted"
    >
      <div className="aspect-video">
        {ready && !reducedMotion && !reducedData ? (
          <FilmPlayer />
        ) : (
          <img
            src={BRAND_FILM.poster}
            alt=""
            loading="lazy"
            decoding="async"
            width={1920}
            height={1080}
            className="block size-full object-contain"
          />
        )}
      </div>
      <p className="sr-only">{BRAND_FILM.synopsis}</p>
    </Panel>
  )
}

const controlClass =
  "grid size-11 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white active:bg-white/30"

function FilmPlayer() {
  const playerRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const hideTimer = useRef<number | undefined>(undefined)
  const [paused, setPaused] = useState(true)
  const [fullscreen, setFullscreen] = useState(false)
  const [active, setActive] = useState(true)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let visible = true
    let resumeOnReturn = false
    const syncPlayback = () => {
      if (!visible || document.hidden) {
        if (!video.paused) {
          resumeOnReturn = true
          video.pause()
        }
      } else if (resumeOnReturn) {
        // Only resume playback we interrupted, never a manual pause.
        resumeOnReturn = false
        void video.play().catch(() => {
          // Autoplay may require another gesture. Keep the play button available.
          setPaused(video.paused)
        })
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      syncPlayback()
    })
    observer.observe(video)
    document.addEventListener("visibilitychange", syncPlayback)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", syncPlayback)
    }
  }, [])

  function showControls() {
    setActive(true)
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setActive(false), 2500)
  }

  useEffect(() => {
    function syncFullscreen() {
      setFullscreen(document.fullscreenElement === playerRef.current)
      showControls()
    }
    document.addEventListener("fullscreenchange", syncFullscreen)
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen)
      window.clearTimeout(hideTimer.current)
    }
  }, [])

  async function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (!video.paused) {
      video.pause()
      return
    }
    try {
      await video.play()
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return
      toast.error("영상을 재생할 수 없어요. 내려받아 확인해 주세요.")
    }
  }

  async function toggleFullscreen() {
    const player = playerRef.current
    const video = videoRef.current as
      | (HTMLVideoElement & {
          webkitEnterFullscreen?: () => void
        })
      | null
    if (!player || !video) return
    try {
      if (document.fullscreenElement === player) {
        await document.exitFullscreen()
      } else if (document.fullscreenEnabled) {
        await player.requestFullscreen()
      } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen()
      } else {
        toast.error("이 브라우저에서는 전체 화면을 지원하지 않아요.")
      }
    } catch {
      toast.error("전체 화면으로 전환하지 못했어요. 다시 시도해 주세요.")
    }
  }

  const playbackLabel = paused ? "재생" : "일시정지"
  const fullscreenLabel = fullscreen ? "전체 화면 종료" : "전체 화면 보기"
  const PlaybackIcon = paused ? PlayIcon : PauseIcon
  const FullscreenIcon = fullscreen ? MinimizeIcon : MaximizeIcon

  return (
    <div
      ref={playerRef}
      className="group/film relative size-full [&:fullscreen]:bg-black"
      onPointerMove={showControls}
    >
      <video
        ref={videoRef}
        role="button"
        tabIndex={0}
        aria-label="영상 재생 또는 일시정지"
        onClick={togglePlayback}
        onKeyDown={(event) => {
          if (event.key !== "Enter" && event.key !== " ") return
          event.preventDefault()
          if (!event.repeat) void togglePlayback()
        }}
        onPlay={() => {
          setPaused(false)
          showControls()
        }}
        onPause={() => setPaused(true)}
        autoPlay
        muted
        loop
        playsInline
        poster={BRAND_FILM.poster}
        className="block size-full cursor-pointer object-contain"
      >
        <source
          src={BRAND_FILM.mobile}
          type="video/mp4"
          media="(max-width: 639px)"
        />
        <source src={BRAND_FILM.webm} type="video/webm" />
        <source src={BRAND_FILM.mp4} type="video/mp4" />
      </video>
      <div
        role="group"
        aria-label="영상 제어"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/70 via-black/35 to-transparent px-2 pt-8 pb-1.5 text-white transition-opacity duration-200 sm:px-4 sm:pt-12 sm:pb-3",
          !paused && !active
            ? "opacity-0 group-has-focus-visible/film:opacity-100 group-has-focus-visible/film:*:pointer-events-auto"
            : "*:pointer-events-auto"
        )}
      >
        <button
          type="button"
          className={controlClass}
          onClick={togglePlayback}
          title={playbackLabel}
          aria-label={playbackLabel}
        >
          <PlaybackIcon aria-hidden className="size-5 fill-current" />
        </button>
        <a
          className={cn(controlClass, "ml-auto")}
          href={BRAND_FILM.mp4}
          download="smlee-brand-film.mp4"
          title="영상 다운로드"
          aria-label="영상 다운로드"
        >
          <DownloadIcon aria-hidden className="size-5" />
        </a>
        <button
          type="button"
          className={controlClass}
          onClick={toggleFullscreen}
          title={fullscreenLabel}
          aria-label={fullscreenLabel}
        >
          <FullscreenIcon aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  )
}
