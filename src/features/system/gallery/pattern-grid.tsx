"use client"

import { lazy, useId } from "react"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"
import { blockGroups, type Block } from "@/features/system/data/showcase"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"
import { BlockView } from "@/features/system/preview/block-preview"
import {
  PreviewCollection,
  PreviewFrame,
} from "@/features/system/preview/preview-frame"
import { SearchLabel } from "@/features/system/search/search-label"

const TemplateThumbnail = lazy(
  () => import("@/features/system/studio/thumbnail")
)

type PatternItem = { exampleSlug?: string; exampleName?: string } & (
  | Block
  | {
      slug: string
      title: string
      description: string
    }
)

export function PatternGrid({
  items,
  query,
  onOpenTemplate,
  navigation,
  filtered,
}: {
  items: readonly PatternItem[]
  query: string
  onOpenTemplate?: (slug: string) => void
  navigation: Pick<ReturnType<typeof useGalleryNavigation>, "href" | "open">
  filtered: boolean
}) {
  const templates = !!onOpenTemplate
  const descriptions = useId()

  function list(rows: readonly PatternItem[], first: boolean) {
    // Pair consecutive compact cards without changing reading or keyboard order.
    const paired = new Set<string>()
    for (let i = 0; i < rows.length - 1; i++) {
      const a = rows[i]
      const b = rows[i + 1]
      if ("wide" in a && !a.wide && "wide" in b && !b.wide) {
        paired.add(a.slug)
        paired.add(b.slug)
        i++
      }
    }
    return (
      <ul
        className={cn(
          "grid gap-x-5 gap-y-8 @min-[44rem]/patterns:grid-cols-2",
          templates && "@min-[56rem]/patterns:grid-cols-3"
        )}
      >
        {rows.map((item, index) => {
          const block = "group" in item ? item : undefined
          const target = item.exampleSlug ?? item.slug
          return (
            <li
              key={item.slug}
              data-showcase-item={item.slug}
              data-wide={block ? !paired.has(item.slug) : undefined}
              className="showcase-pattern group/pattern relative flex min-w-0 flex-col"
            >
              {!block ? (
                <div
                  inert
                  aria-hidden="true"
                  className="flex min-h-68 flex-1 items-center justify-center rounded-(--show-radius) bg-(--show-stage) p-[clamp(0.75rem,2.8cqw,1.5rem)]"
                >
                  <div className="showcase-pattern-shell w-full max-w-3xl min-w-0 rounded-(--ui-radius-surface) border border-border/75 bg-card shadow-(--ui-shadow-card)">
                    <div className="flex items-center gap-2 border-b border-border/70 px-4 py-3 text-xs font-medium tracking-tight text-muted-foreground">
                      <span className="size-1.5 rounded-full bg-(--ui-action)" />
                      회원가입 안내
                    </div>
                    <PreviewFrame slug={item.slug} eager={first && index < 2}>
                      <div className="w-full min-w-0">
                        <TemplateThumbnail slug={item.slug} />
                      </div>
                    </PreviewFrame>
                  </div>
                </div>
              ) : (
                <div className="showcase-pattern-block">
                  <PreviewFrame slug={item.slug} eager={first && index < 2}>
                    <BlockView item={block} />
                  </PreviewFrame>
                </div>
              )}
              <Link
                href={navigation.href(target)}
                prefetch={false}
                scroll={false}
                className={cn(
                  "showcase-caption min-w-0",
                  templates &&
                    "before:absolute before:inset-0 before:z-10 before:content-['']"
                )}
                aria-label={item.title + " 상세 보기"}
                aria-describedby={descriptions + item.slug}
                onNavigate={(event) =>
                  navigation.open(event, target, onOpenTemplate)
                }
              >
                <span className="grid min-w-0 gap-1 wrap-anywhere break-keep">
                  <span>
                    <SearchLabel text={item.title} query={query} />
                  </span>
                  <span
                    id={descriptions + item.slug}
                    className="text-[13px]/5 font-normal tracking-normal text-muted-foreground"
                  >
                    <SearchLabel text={item.description} query={query} />
                    {item.exampleName && (
                      <span
                        className="mt-1 block font-medium text-foreground"
                        lang="en"
                      >
                        <SearchLabel text={item.exampleName} query={query} />
                      </span>
                    )}
                  </span>
                </span>
                {!block && (
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted-foreground group-hover/pattern:text-foreground"
                  />
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    )
  }
  if (templates)
    return <div className="@container/patterns">{list(items, true)}</div>
  const feature =
    !filtered && !query
      ? items.find((item) => item.slug === "block-booking")
      : undefined
  const groups = blockGroups
    .map((group) => ({
      name: group,
      rows: items.filter(
        (item) => item !== feature && "group" in item && item.group === group
      ),
    }))
    .filter((group) => group.rows.length)
  return (
    <PreviewCollection
      className="block-collection @container/patterns"
      inventory={items}
    >
      {feature && (
        <section data-featured-block="">{list([feature], true)}</section>
      )}
      {groups.map(({ name, rows }, index) => (
        <section
          key={name}
          data-block-group={name}
          aria-labelledby={descriptions + "-group-" + index}
        >
          <h2
            id={descriptions + "-group-" + index}
            className={filtered ? "sr-only" : "block-collection-heading"}
          >
            {name}
            <span>
              {rows.length}
              <span className="sr-only">개</span>
            </span>
          </h2>
          {list(rows, index === 0)}
        </section>
      ))}
    </PreviewCollection>
  )
}
