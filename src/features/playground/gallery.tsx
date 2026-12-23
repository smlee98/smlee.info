"use client"

import type { Route } from "next"
import Link from "next/link"

import { catalog } from "./catalog"
import { CardPreview } from "./controls"

// Preserve the configurable examples and their existing documentation URLs.
export function PlaygroundCard({
  caption,
  accent,
  slug,
  title,
}: {
  caption: string
  accent: string
  slug: string
  title: string
}) {
  return (
    <>
      {catalog[slug] ? (
        <CardPreview accent={accent} slug={slug} title={title} />
      ) : (
        <div className="grid min-h-56 flex-1 place-items-center rounded-2xl bg-muted">
          {title}
        </div>
      )}
      <Link
        href={`/components/${slug}` as Route}
        prefetch={false}
        aria-label={title}
        aria-describedby={`caption-${slug}`}
        className="showcase-caption"
      >
        <span id={`caption-${slug}`}>{caption}</span>
        <span lang="en">{title}</span>
      </Link>
    </>
  )
}
