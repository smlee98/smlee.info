"use client"

import { useId, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, ChevronDown } from "lucide-react"

import { patterns, type Block } from "@/features/system/data/showcase"
import { detailPath } from "@/features/system/navigation/detail-path"

const blocks = new Map<string, Block>(
  patterns.blocks.map((block) => [block.slug, block])
)
const limit = 4

export function RelatedBlocks({ slugs = [] }: { slugs?: readonly string[] }) {
  const [expanded, setExpanded] = useState(false)
  const id = useId()
  if (!slugs.length) return null
  return (
    <nav
      aria-label="이 컴포넌트를 사용한 블록"
      className="my-6 grid min-w-0 gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="min-w-0 text-sm font-semibold tracking-tight break-keep">
          이 컴포넌트를 사용한 블록
          <span className="ms-1.5 font-normal text-muted-foreground tabular-nums">
            {slugs.length}
          </span>
        </h3>
        {slugs.length > limit && (
          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            className="showcase-sample-toggle min-h-11 shrink-0"
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true })
              setExpanded((value) => !value)
            }}
          >
            {expanded ? "접기" : "모두 보기"}
            <ChevronDown className="size-3.5 shrink-0" aria-hidden />
          </button>
        )}
      </div>
      <ul id={id} className="grid gap-2 sm:grid-cols-2">
        {slugs.slice(0, expanded ? slugs.length : limit).map((slug) => {
          const block = blocks.get(slug)
          if (!block) return null
          return (
            <li key={slug}>
              <Link
                href={detailPath("blocks", slug)}
                prefetch={false}
                className="group flex min-h-14 scroll-mt-[calc(var(--header-height)+4rem)] items-center gap-3 rounded-xl bg-muted/50 px-4 py-3 text-sm font-medium tracking-tight transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] motion-reduce:transition-none"
              >
                <span className="min-w-0 flex-1 wrap-anywhere break-keep">
                  {block.title}
                </span>
                <span className="shrink-0 text-xs font-normal text-muted-foreground">
                  {block.group}
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground"
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
