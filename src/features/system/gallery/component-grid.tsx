import type { Dispatch, SetStateAction } from "react"
import Link from "next/link"

import { PlaygroundCard } from "@/features/playground/gallery"
import type { showcaseSections } from "@/features/system/data/groups"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"
import { ListPreview } from "@/features/system/preview/example"
import { PreviewCollection } from "@/features/system/preview/preview-frame"
import type { observeHints } from "@/features/system/preview/preview-motion"
import { previewMode } from "@/features/system/preview/preview-motion"
import { SearchLabel } from "@/features/system/search/search-label"

import type { Edits } from "./model"

export function ComponentGrid({
  query,
  sections,
  accent,
  edits,
  update,
  connect,
  navigation,
  filtered,
}: {
  query: string
  sections: ReturnType<typeof showcaseSections>
  accent: string
  edits: Edits
  update: Dispatch<SetStateAction<Edits>>
  connect: (root: HTMLElement) => ReturnType<typeof observeHints>
  navigation: Pick<ReturnType<typeof useGalleryNavigation>, "href" | "open">
  filtered: boolean
}) {
  return (
    <PreviewCollection inventory={sections} connect={connect}>
      {sections.map(({ group, items }, sectionIndex) => (
        <section data-component-group={group} aria-label={group} key={group}>
          <h2
            className={
              filtered || group === "주요 컴포넌트"
                ? "sr-only"
                : "showcase-heading"
            }
          >
            {group}
          </h2>
          <ul className="showcase-grid">
            {items.map((item, index) => (
              <li
                className="group/card row-span-2 grid min-w-0 grid-cols-1 grid-rows-subgrid gap-y-0"
                data-frame={item.frame}
                data-behavior={item.behavior}
                data-playback={item.playback}
                data-preview-mode={previewMode(item.slug, item.playback)}
                key={item.slug}
                data-demo={item.slug}
              >
                {item.kind === "playground" ? (
                  <PlaygroundCard
                    accent={accent}
                    slug={item.slug}
                    title={item.name}
                  />
                ) : (
                  <ListPreview
                    item={item}
                    eager={sectionIndex === 0 && index < (filtered ? 3 : 6)}
                    values={edits[item.slug]}
                    update={update}
                  />
                )}
                <Link
                  href={navigation.href(item.slug)}
                  prefetch={false}
                  scroll={false}
                  data-show-code={item.kind === "system" ? "" : undefined}
                  aria-description="컴포넌트 상세 보기"
                  className="showcase-caption"
                  onNavigate={(event) => navigation.open(event, item.slug)}
                >
                  <span>
                    <SearchLabel text={item.title} query={query} />
                  </span>
                  <span lang="en">
                    <SearchLabel text={item.name} query={query} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PreviewCollection>
  )
}
