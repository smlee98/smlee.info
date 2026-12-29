"use client"

import { lazy } from "react"

import { examples } from "@/features/system/examples"

import { PreviewFrame } from "./preview-frame"

const Playground = lazy(() =>
  import("@/features/playground/demo").then(({ StandaloneDemo }) => ({
    default: StandaloneDemo,
  }))
)

export function FeaturedPreview({
  slug,
  kind,
}: {
  slug: string
  kind: "playground" | "system"
}) {
  const Example = examples[slug]
  return (
    <PreviewFrame slug={slug}>
      {kind === "playground" ? <Playground slug={slug} /> : <Example />}
    </PreviewFrame>
  )
}
