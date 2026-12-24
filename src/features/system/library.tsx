"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Bookmark, BookMarked, Clock3, SwatchBook } from "lucide-react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import { detailPath } from "./detail-path"
import { readPreference, savePreference, usePreference } from "./preference"

const savedKey = "showcase:saved"
const historyKey = "showcase:history"

function slugs(raw: string) {
  return [...new Set(raw.split(",").filter(Boolean))]
}
function toggle(slug: string) {
  const old = slugs(readPreference(savedKey))
  savePreference(
    savedKey,
    (old.includes(slug) ? old.filter((s) => s !== slug) : [slug, ...old]).join(
      ","
    )
  )
}

export function SaveDetail({ slug }: { slug: string }) {
  const active = slugs(usePreference(savedKey)).includes(slug)
  useEffect(() => {
    const next = [
      slug,
      ...slugs(readPreference(historyKey)).filter((s) => s !== slug),
    ].slice(0, 10)
    savePreference(historyKey, next.join(","))
  }, [slug])
  return (
    <button
      type="button"
      aria-label="즐겨찾기"
      title={active ? "즐겨찾기 해제" : "즐겨찾기에 추가"}
      aria-pressed={active}
      onClick={() => toggle(slug)}
      className="inline-flex size-10 items-center justify-center rounded-full text-muted-foreground hover:bg-muted aria-pressed:text-(--ui-secondary-fg)"
    >
      <Bookmark size={17} fill={active ? "currentColor" : "none"} aria-hidden />
    </button>
  )
}

type Item = { slug: string; title: string; name: string }

export function Library({
  components,
  blocks,
}: {
  components: readonly { items: Item[] }[]
  blocks: readonly Item[]
}) {
  const [open, show] = useState(false)
  const history = usePreference(historyKey)
  const saved = usePreference(savedKey)
  const index = open
    ? new Map(
        components
          .flatMap((group) => group.items)
          .map((item) => [item.slug, item])
      )
    : null
  function list(value: string, bookmarks: boolean) {
    if (!index) return null
    const rows = slugs(value).flatMap((slug) => {
      const block = blocks.find((item) => item.slug === slug)
      const item = block ?? index.get(slug)
      if (!item) return []
      return (
        <li key={slug} className="flex items-center">
          <Link
            href={detailPath(block ? "blocks" : "components", slug)}
            prefetch={false}
            onNavigate={() => show(false)}
            className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-xl px-2 font-medium hover:bg-muted"
          >
            <span className="truncate">{item.title}</span>
            <span className="truncate text-xs text-muted-foreground">
              {block ? "블록" : item.name}
            </span>
          </Link>
          {bookmarks && (
            <button
              type="button"
              aria-label={item.title + " 즐겨찾기 해제"}
              onClick={() => toggle(slug)}
              className="grid size-10 shrink-0 place-items-center rounded-full text-(--ui-secondary-fg) hover:bg-muted"
            >
              <Bookmark aria-hidden size={15} fill="currentColor" />
            </button>
          )}
        </li>
      )
    })
    return rows.length ? (
      <ul>{rows}</ul>
    ) : (
      <p className="px-2 py-3 text-sm leading-6 text-muted-foreground">
        {bookmarks
          ? "상세 화면에서 북마크를 누르면 여기에 모아 볼 수 있어요."
          : "아직 살펴본 항목이 없어요."}
      </p>
    )
  }
  return (
    <div className="flex shrink-0 items-center">
      <Link
        title="디자인 기준"
        aria-label="디자인 기준"
        href="/foundations"
        prefetch={false}
        className="inline-flex h-10 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <SwatchBook aria-hidden size={17} />
        <span className="hidden xl:inline">디자인 기준</span>
      </Link>
      <Popover open={open} onOpenChange={show}>
        <PopoverTrigger asChild>
          <button
            type="button"
            title="보관함"
            aria-label="보관함"
            className="grid size-10 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <BookMarked aria-hidden size={17} />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          collisionPadding={12}
          aria-label="보관함"
          className="max-h-[min(65dvh,var(--radix-popover-content-available-height))] w-80 overflow-y-auto overscroll-contain p-3"
        >
          <div>
            <h2 className="flex items-center gap-2 px-2 pt-2 text-xs font-semibold text-muted-foreground">
              <Bookmark size={14} aria-hidden />
              즐겨찾기
            </h2>
            {list(saved, true)}
          </div>
          <div className="border-t pt-2">
            <div className="flex min-h-10 items-center justify-between px-2 text-xs text-muted-foreground">
              <h2 className="flex items-center gap-2 font-semibold">
                <Clock3 size={14} aria-hidden />
                최근 본 항목
              </h2>
              {history && (
                <button
                  type="button"
                  className="min-h-9 hover:text-foreground"
                  onClick={() => savePreference(historyKey, "")}
                >
                  기록 지우기
                </button>
              )}
            </div>
            {list(history, false)}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
