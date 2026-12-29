import { memo, type Dispatch, type SetStateAction } from "react"

import { useIsClient } from "@/hooks/use-is-client"
import catalog from "@/features/system/data/catalog.json"
import { sampleLink } from "@/features/system/detail/related-samples"
import { examples } from "@/features/system/examples"
import SaveExample from "@/features/system/examples/button"
import SwitchExample from "@/features/system/examples/switch"
import type { Edits, Item, PreviewProps } from "@/features/system/gallery/model"
import { settingFields, type Values } from "@/features/system/gallery/options"
import { Settings } from "@/features/system/gallery/settings"
import { PreviewFrame } from "@/features/system/preview/preview-frame"
import { scenarios } from "@/features/system/scenarios"

function renderLink(id: string) {
  return sampleLink(
    id,
    (slug) => catalog.find((item) => item.slug === slug)?.title
  )
}

export function Example({
  item,
  detail = false,
  eager = false,
  values,
  change,
}: PreviewProps) {
  // Reuse the primitives already loaded by the toolbar. Only the save button
  // can render before hydration: Radix form controls add browser-sized inputs.
  const hydrated = useIsClient()
  const initial =
    item.slug === "button"
      ? SaveExample
      : item.slug === "switch"
        ? SwitchExample
        : undefined
  const View = initial ?? examples[item.slug] ?? scenarios[item.slug]?.view
  const selection = [
    "switch",
    "tabs",
    "radio-group",
    "toggle-button",
    "progress-bar",
  ].includes(item.slug)
    ? { onEdit: (next: Values) => change({ ...values, ...next }) }
    : undefined
  return (
    <PreviewFrame
      slug={item.slug}
      detail={detail}
      initial={item.slug === "button" && !detail}
      eager={eager}
      configurable={settingFields(item.slug, false).length > 0}
    >
      <View
        {...values}
        {...selection}
        {...(item.slug === "scenario-motion" ||
        item.slug === "scenario-feedback"
          ? { renderLink }
          : {})}
        key={item.slug}
      />
      {!detail && hydrated && (
        <Settings
          slug={item.slug}
          values={values}
          change={change}
          detail={false}
        />
      )}
    </PreviewFrame>
  )
}

export const ListPreview = memo(function ListPreview({
  item,
  values,
  eager,
  update,
}: {
  item: Item
  eager: boolean
  values?: Values
  update: Dispatch<SetStateAction<Edits>>
}) {
  return (
    <Example
      item={item}
      eager={eager}
      values={values ?? {}}
      change={(next) =>
        update((previous) => ({ ...previous, [item.slug]: next }))
      }
    />
  )
})

export function StandaloneExample({ slug }: { slug: string }) {
  const View = examples[slug] ?? scenarios[slug].view
  return <View />
}
