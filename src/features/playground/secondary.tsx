"use client"

import { lazy, Suspense, type ComponentType } from "react"

import type { Values } from "./catalog"

type Update = (key: string, value: string) => void
type LiveProps = { update: Update }
const previews: Record<string, ComponentType<LiveProps>> = {
  "bookmark-button": lazy(
    () =>
      import("@/features/system/examples/bookmark-button") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "number-roll": lazy(
    () =>
      import("@/features/system/examples/number-roll") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
}
export function Demo({
  slug,
  values,
  update,
}: {
  slug: string
  values: Values
  update: Update
}) {
  const View = previews[slug]
  if (!View) return null
  return (
    <Suspense
      fallback={
        <span role="status" data-preview-loading="">
          불러오는 중…
        </span>
      }
    >
      <View {...values} update={update} />
    </Suspense>
  )
}
