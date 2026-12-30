"use client"

import { useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Mountain, Trees, Waves } from "lucide-react"

import { Button } from "@/components/sml/button"

const slides = [
  "서울 · 산책하기",
  "제주 · 바람 느끼기",
  "속초 · 바다 보기",
].map((title, i) => {
  const Icon = [Trees, Mountain, Waves][i]
  const style = [
    "bg-blue-500/15 text-blue-800 dark:text-blue-200",
    "bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
    "bg-violet-500/15 text-violet-800 dark:text-violet-200",
  ][i]
  const [place, action] = title.split(" · ")
  return {
    id: title,
    title,
    thumbnail: (
      <span className={`grid size-full place-items-center ${style}`}>
        <Icon className="size-3.5" aria-hidden />
      </span>
    ),
    content: (
      <div
        className={`relative flex h-32 flex-col justify-center gap-1 overflow-hidden px-4 text-sm font-medium ${style}`}
      >
        <Icon
          className="absolute -end-3 -bottom-4 size-32 rotate-12 opacity-15"
          strokeWidth={1.15}
          aria-hidden
        />
        <span className="sr-only">{title}</span>
        <span aria-hidden className="text-xs">
          {place}
        </span>
        <strong aria-hidden className="text-xl font-semibold">
          {action}
        </strong>
      </div>
    ),
  }
})
export default function Example({
  pagination = "thumbnail",
}: { pagination?: "thumbnail" | "banner" | "card" } = {}) {
  const [active, setActive] = useState(0)
  const [distance, setDistance] = useState(0)
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ id: number; x: number; time: number } | null>(null)
  function go(index: number) {
    setActive(Math.max(0, Math.min(slides.length - 1, index)))
  }
  return (
    <section
      aria-label="이번 주 추천 장소"
      className="grid w-full max-w-80 gap-3"
    >
      <div className="relative overflow-hidden rounded-[20px]">
        <div
          className="flex cursor-grab touch-pan-y gap-2 select-none active:cursor-grabbing motion-safe:transition-transform motion-safe:duration-250 motion-safe:ease-out"
          style={{
            transform:
              "translateX(calc(" +
              -active * 100 +
              "% - " +
              active * 8 +
              "px + " +
              distance +
              "px))",
            transition: dragging ? "none" : undefined,
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            setDragging(true)
            start.current = { id: e.pointerId, x: e.clientX, time: e.timeStamp }
          }}
          onPointerMove={(e) => {
            const origin = start.current
            if (!origin || origin.id !== e.pointerId) return
            const dx = e.clientX - origin.x
            const edge =
              (dx > 0 && active === 0) ||
              (dx < 0 && active === slides.length - 1)
            setDistance(
              Math.max(
                -e.currentTarget.clientWidth,
                Math.min(e.currentTarget.clientWidth, dx * (edge ? 0.24 : 1))
              )
            )
          }}
          onPointerUp={(e) => {
            const origin = start.current
            if (!origin || origin.id !== e.pointerId) return
            const dx = e.clientX - origin.x
            if (
              Math.abs(dx) > e.currentTarget.clientWidth / 3 ||
              (Math.abs(dx) > 32 &&
                Math.abs(dx) / (e.timeStamp - origin.time) > 0.56)
            )
              go(active + (dx > 0 ? -1 : 1))
            setDragging(false)
            start.current = null
            setDistance(0)
          }}
          onLostPointerCapture={() => {
            setDragging(false)
            start.current = null
            setDistance(0)
          }}
          data-dragging={dragging}
        >
          {slides.map(({ id, content }, i) => (
            <div
              key={id}
              className="w-full shrink-0 overflow-hidden rounded-[20px]"
              aria-hidden={i !== active}
            >
              {content}
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          size="icon-lg"
          aria-label="이전"
          disabled={!active}
          onClick={() => go(active - 1)}
        >
          <ChevronLeft />
        </Button>
        <div className="flex flex-wrap items-center gap-1">
          {slides.map(({ id, thumbnail }, i) => (
            <Button
              key={id}
              aria-label={id}
              aria-pressed={active === i}
              size="icon-lg"
              variant={active === i ? "secondary" : "ghost"}
              onClick={() => go(i)}
            >
              {pagination === "thumbnail" ? (
                thumbnail
              ) : pagination === "card" ? (
                i + 1
              ) : (
                <span className="h-1 w-5 rounded-full bg-current" />
              )}
            </Button>
          ))}
        </div>
        <Button
          variant="secondary"
          size="icon-lg"
          aria-label="다음"
          disabled={active === slides.length - 1}
          onClick={() => go(active + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </section>
  )
}
