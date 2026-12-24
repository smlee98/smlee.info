"use client"

import type { Route } from "next"
import Link from "next/link"
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Link2,
  TriangleAlert,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"

import { detailPath } from "./detail-path"

export function ShareDetail({ slug, block }: { slug: string; block: boolean }) {
  const { copy, state } = useCopyToClipboard()
  const Icon =
    state === "done" ? Check : state === "error" ? TriangleAlert : Link2
  const message =
    state === "done"
      ? "링크를 복사했어요."
      : state === "error"
        ? "링크를 복사하지 못했어요."
        : ""
  return (
    <button
      type="button"
      title={message || "링크 복사"}
      aria-label="링크 복사"
      className="showcase-reset sm:min-w-24"
      onClick={() =>
        void copy(
          () =>
            new URL(
              detailPath(block ? "blocks" : "components", slug),
              window.location.origin
            ).href
        )
      }
    >
      <Icon size={16} aria-hidden />
      <span className="hidden sm:inline">
        {state === "done"
          ? "복사했어요"
          : state === "error"
            ? "복사 실패"
            : "링크 복사"}
      </span>
      <span aria-live="polite" className="sr-only">
        {message}
      </span>
    </button>
  )
}

type Destination = { slug: string; title: string; kind?: string }

export function DetailNeighbors({
  items,
  slug,
  href,
}: {
  items: readonly Destination[]
  slug: string
  href: (slug: string) => Route
}) {
  const index = items.findIndex((item) => item.slug === slug)
  if (index < 0 || items.length < 2) return null
  return (
    <nav
      aria-label="목록 순서로 이동"
      className="mt-8 grid grid-cols-2 gap-3 border-t border-border/70 pt-5"
    >
      {[-1, 1].map((step) => {
        const item = items[index + step]
        if (!item) return null
        const next = step === 1
        const Icon = next ? ArrowRight : ArrowLeft
        return (
          <Link
            key={item.slug}
            rel={next ? "next" : "prev"}
            href={
              item.kind === "playground"
                ? (`/components/${item.slug}` as Route)
                : href(item.slug)
            }
            prefetch={false}
            scroll={item.kind === "playground"}
            className={cn(
              "group grid min-w-0 gap-1.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/65 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
              next && "col-start-2 justify-items-end text-end"
            )}
          >
            <span
              className={cn(
                "flex items-center gap-1 text-xs font-medium text-muted-foreground group-hover:text-foreground",
                next && "flex-row-reverse"
              )}
            >
              <Icon size={14} aria-hidden />
              {next ? "다음" : "이전"}
            </span>
            <span className="text-sm font-semibold wrap-anywhere break-keep">
              {item.title}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
