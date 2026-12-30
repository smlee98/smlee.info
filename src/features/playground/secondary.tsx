"use client"

import { lazy, Suspense, type ComponentType } from "react"

import type { Values } from "./catalog"

type Update = (key: string, value: string) => void
type LiveProps = { update: Update }
const previews: Record<string, ComponentType<LiveProps>> = {
  "copy-button": lazy(
    () =>
      import("@/features/system/examples/copy-button") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "bookmark-button": lazy(
    () =>
      import("@/features/system/examples/bookmark-button") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "progress-ring": lazy(
    () =>
      import("@/features/system/examples/progress-ring") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "number-roll": lazy(
    () =>
      import("@/features/system/examples/number-roll") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "github-contributions": lazy(
    () =>
      import("@/features/system/examples/github-contributions") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "thinking-indicator": lazy(
    () =>
      import("@/features/system/examples/thinking-indicator") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "middle-truncation": lazy(
    () =>
      import("@/features/system/examples/middle-truncation") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "chevrons-up-down-icon": lazy(
    () =>
      import("@/features/system/examples/chevrons-up-down-icon") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "icon-swap": lazy(
    () =>
      import("@/features/system/examples/icon-swap") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "text-flip": lazy(
    () =>
      import("@/features/system/examples/text-flip") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  "dot-grid-spotlight": lazy(
    () =>
      import("@/features/system/examples/dot-grid-spotlight") as Promise<{
        default: ComponentType<LiveProps>
      }>
  ),
  haptic: lazy(
    () =>
      import("@/features/system/examples/haptic") as Promise<{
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
