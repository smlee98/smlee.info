import Link from "next/link"
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  FileClock,
  Files,
  ListChecks,
  MessagesSquare,
  PanelsTopLeft,
  TableProperties,
} from "lucide-react"

import { screens, topics } from "@/features/system/data/collections"
import { examplesOf, sourceOf } from "@/features/system/data/example-groups"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"
import { searchMatches } from "@/features/system/search/search"

const glyphs = [
  PanelsTopLeft,
  Files,
  TableProperties,
  FileClock,
  ListChecks,
  ChartNoAxesCombined,
  MessagesSquare,
]
export function directoryRows(blocks: boolean, query: string) {
  const list = blocks ? screens : topics
  const rows = list.map((x, i) => ({
    ...x,
    title: sourceOf(x.slug).title,
    icon: blocks ? glyphs[i] : undefined,
  }))
  return searchMatches(
    rows,
    query,
    (x) => [sourceOf(x.slug).name, sourceOf(x.slug).keywords],
    examplesOf
  )
}
export function Directory({
  rows,
  navigation,
  blocks,
}: {
  rows: ReturnType<typeof directoryRows>
  blocks: boolean
  navigation: Pick<ReturnType<typeof useGalleryNavigation>, "href" | "open">
}) {
  if (!rows.length) return null
  return (
    <section
      id="related-collections"
      aria-label={blocks ? "화면" : "디자인 기준"}
      className="surface-directory"
      data-screens={blocks}
    >
      <h2>{blocks ? "화면" : "디자인 기준"}</h2>
      <div>
        {rows.map(({ item, exampleName, exampleSlug }) => {
          const Icon = item.icon
          const slug = exampleSlug ?? item.slug
          return (
            <Link
              key={item.slug}
              data-showcase-item={item.slug}
              className="showcase-caption"
              href={navigation.href(slug)}
              onNavigate={(event) => navigation.open(event, slug)}
              prefetch={false}
              scroll={false}
            >
              {Icon && <Icon aria-hidden size={18} />}
              <span>
                {item.name}
                {exampleName && (
                  <span className="block text-xs font-normal wrap-anywhere text-muted-foreground">
                    {exampleName}
                  </span>
                )}
              </span>
              <ArrowUpRight aria-hidden size={14} />
            </Link>
          )
        })}
      </div>
    </section>
  )
}
