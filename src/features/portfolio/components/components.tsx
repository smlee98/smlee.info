import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getComponentCollection } from "@/features/system/data/collection"
import { extra } from "@/features/system/data/groups"
import { ComponentCaption } from "@/features/system/gallery/component-caption"
import { detailPath } from "@/features/system/navigation/detail-path"
import { FeaturedPreview } from "@/features/system/preview/featured-preview"
import { PreviewCollection } from "@/features/system/preview/preview-frame"

import { Panel, PanelHeader, PanelTitle, PanelTitleSup } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "components"
const featured = [
  "bookmark-button",
  "switch",
  "number-roll",
  "tabs",
  "progress-ring",
  "color-picker",
]

export function Components() {
  const { items, entries } = getComponentCollection()
  // The home selection includes document variants with their own public links.
  const bySlug = new Map(items.map((item) => [item.slug, item]))
  for (const entry of entries) {
    if (!bySlug.has(entry.slug))
      bySlug.set(entry.slug, {
        ...extra(entry),
        href: detailPath("components", entry.slug),
      })
  }

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>컴포넌트</a>
          <PanelTitleSup>({items.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>
      <div className="px-4 py-5" data-ui-theme="featured">
        <PreviewCollection className="featured-collection" inventory={featured}>
          <ul className="showcase-grid">
            {featured.map((slug) => {
              const item = bySlug.get(slug)
              if (!item) throw new Error(`Missing featured component: ${slug}`)
              return (
                <li
                  key={slug}
                  data-demo={slug}
                  data-frame={item.frame}
                  className="flex min-w-0 flex-col"
                >
                  <FeaturedPreview slug={slug} kind={item.kind} />
                  <h3>
                    <Link
                      href={item.href}
                      className="showcase-caption"
                      prefetch={false}
                    >
                      <ComponentCaption name={item.name} />
                    </Link>
                  </h3>
                </li>
              )
            })}
          </ul>
        </PreviewCollection>
      </div>
      <div className="screen-line-top flex justify-center py-2">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="secondary"
          size="sm"
          asChild
        >
          <Link href="/components" prefetch={false}>
            모든 컴포넌트 보기
            <ArrowRightIcon />
          </Link>
        </Button>
      </div>
    </Panel>
  )
}
