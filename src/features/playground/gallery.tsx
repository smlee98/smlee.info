"use client"

import { PreviewFrame } from "@/features/system/preview/preview-frame"

import { catalog } from "./catalog"
import { CardPreview } from "./controls"

// Preserve the configurable examples and their existing documentation URLs.
export function PlaygroundCard({
  accent,
  slug,
  title,
}: {
  accent: string
  slug: string
  title: string
}) {
  return (
    <>
      {catalog[slug] ? (
        <PreviewFrame
          slug={slug}
          configurable
          className="showcase-frame overflow-hidden"
        >
          <CardPreview accent={accent} slug={slug} title={title} />
        </PreviewFrame>
      ) : (
        <div className="grid min-h-56 flex-1 place-items-center rounded-2xl bg-muted">
          {title}
        </div>
      )}
    </>
  )
}
