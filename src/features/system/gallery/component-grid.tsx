import { useId, type Dispatch, type SetStateAction } from "react"
import Link from "next/link"

import { PlaygroundCard } from "@/features/playground/gallery"
import type { showcaseSections } from "@/features/system/data/groups"
import type { useGalleryNavigation } from "@/features/system/navigation/use-gallery-navigation"
import { ListPreview } from "@/features/system/preview/example"
import { PreviewCollection } from "@/features/system/preview/preview-frame"
import type { observeHints } from "@/features/system/preview/preview-motion"
import { previewMode } from "@/features/system/preview/preview-motion"

import { ComponentCaption } from "./component-caption"
import type { Edits } from "./model"

const broad = new Set([
  "color-picker",
  "list-view",
  "data-grid",
  "table",
  "line-chart",
  "bar-chart",
  "pie-chart",
  "radar-chart",
  "github-contributions",
  "rich-text-editor",
  "resizable",
  "chat-message",
  "markdown",
  "audio-player",
  "map",
  "calendar",
])
const compact = new Set([
  "button",
  "toggle-button",
  "switch",
  "progress-bar",
  "meter",
  "spinner",
  "badge",
  "avatar",
  "tooltip",
  "popover",
  "toast",
  "number-value",
  "skeleton",
  "link",
  "dropdown",
  "modal",
  "sheet",
  "pagination",
  "breadcrumbs",
  "input-otp",
])
function scale(slug: string, frame: string) {
  if (broad.has(slug) || frame === "wide") return "broad"
  if (compact.has(slug)) return "small"
  return "regular"
}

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
  const hintId = useId()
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
          <ul
            className="showcase-grid"
            data-opening={group === "주요 컴포넌트" || undefined}
          >
            {items.map((item, index) => (
              <li
                className="group/card flex min-w-0 flex-col"
                data-frame={item.frame}
                data-size={scale(item.slug, item.frame)}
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
                <div className="min-w-0">
                  <Link
                    href={navigation.href(item.exampleSlug ?? item.slug)}
                    prefetch={false}
                    scroll={false}
                    data-show-code={item.kind === "system" ? "" : undefined}
                    aria-description="컴포넌트 상세 보기"
                    aria-describedby={
                      item.exampleName ? hintId + item.slug : undefined
                    }
                    className="showcase-caption"
                    onNavigate={(event) =>
                      navigation.open(event, item.exampleSlug ?? item.slug)
                    }
                  >
                    <ComponentCaption name={item.name} query={query} />
                  </Link>
                  {item.exampleName && (
                    <p
                      id={hintId + item.slug}
                      data-example-match=""
                      className="px-[5px] text-xs leading-5 wrap-anywhere text-muted-foreground"
                    >
                      <span lang="en">{item.exampleName}</span> 예제 포함
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </PreviewCollection>
  )
}
