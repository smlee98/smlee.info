"use client"

import { Mountain, Trees, Waves } from "lucide-react"

import { Carousel } from "@/components/ui/display"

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
        className={`relative flex h-24 flex-col justify-center gap-1 overflow-hidden px-4 text-sm font-medium ${style}`}
      >
        <Icon
          className="absolute -end-3 -bottom-4 size-24 rotate-12 opacity-15"
          strokeWidth={1.15}
          aria-hidden
        />
        <span className="sr-only">{title}</span>
        <span aria-hidden className="text-xs">
          {place}
        </span>
        <strong aria-hidden className="text-lg font-semibold">
          {action}
        </strong>
      </div>
    ),
  }
})
export default function Example({
  pagination = "thumbnail",
}: { pagination?: "thumbnail" | "banner" | "card" } = {}) {
  const thumbnails = pagination === "thumbnail"
  return (
    <div className="w-full max-w-60">
      <Carousel
        pagination={thumbnails ? undefined : pagination}
        slides={
          thumbnails
            ? slides
            : slides.map(({ id, title, content }) => ({ id, title, content }))
        }
        label="이번 주 추천 장소"
      />
    </div>
  )
}
