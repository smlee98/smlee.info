import { notFound, redirect } from "next/navigation"

import { catalog, isComponentId } from "@/config/component-menu"
import { entries } from "@/features/smlee/catalog"

const retired = new Set([
  "/components/blocks",
  "/components/interactions",
  "/components/templates",
  "/components/cell-color-picker",
  ...entries.map(({ path }) => path),
])

const mediaRoutes = new Map([
  ["chat-message-actions", "chat-message#example"],
  ["chat-source", "chat-message#usage"],
  ["chat-tool", "agent-progress#example"],
  ["chain-of-thought", "agent-progress#example"],
  ["reasoning", "agent-progress#example"],
  ["chat-attachment", "prompt-input#usage"],
  ["model-selector", "prompt-input#navigation"],
  ["prompt-suggestion", "prompt-input#example"],
  ["text-shimmer", "streaming-text#example"],
  ["thinking-indicator", "streaming-text#example"],
  ["waveform", "audio-player#example"],
  ["voice-visualizer", "speech-input#example"],
  ["mic-selector", "speech-input#navigation"],
  ["code-block", "markdown#navigation"],
])

export function redirectLegacy(path: string): never {
  if (path === "/components/textarea" || path === "/components/view/textarea") {
    redirect(catalog["text-area"].href)
  }
  if (path === "/components/link" || path === "/components/view/link") {
    redirect("/components/view/button#link")
  }
  const overlay = path.match(
    /^\/components\/(?:view\/)?(alert-dialog|drawer|context-menu|hover-card)$/
  )
  if (overlay) {
    const owner = entries.find(({ slug }) => slug === overlay[1])?.owner
    if (owner && isComponentId(owner)) {
      redirect(`${catalog[owner].href}#navigation`)
    }
  }
  const information = path.match(
    /^\/components\/(?:view\/)?(avatar-group|chip|item-card|item-card-group)$/
  )
  if (information) {
    const owner = entries.find(({ slug }) => slug === information[1])?.owner
    if (owner && isComponentId(owner)) {
      const section =
        information[1] === "chip"
          ? "example"
          : information[1] === "item-card"
            ? "usage"
            : "navigation"
      redirect(`${catalog[owner].href}#${section}`)
    }
  }
  if (/^\/components\/(?:view\/)?toggle-button-group$/.test(path)) {
    redirect(`${catalog.segment.href}#example`)
  }
  const tools = path.match(
    /^\/components\/(?:view\/)?(bookmark-button|emoji-picker|action-bar)$/
  )
  if (tools) {
    const owner = entries.find(({ slug }) => slug === tools[1])?.owner
    if (owner && isComponentId(owner)) {
      const section =
        tools[1] === "bookmark-button"
          ? "example"
          : tools[1] === "action-bar"
            ? "navigation"
            : "usage"
      redirect(`${catalog[owner].href}#${section}`)
    }
  }
  if (/^\/components\/(?:view\/)?list-box$/.test(path)) {
    redirect(`${catalog["list-view"].href}#example`)
  }
  const form = path.match(
    /^\/components\/(?:view\/)?(description|field-error|label|error-message|number-stepper|autocomplete|color-area|color-field|color-slider|color-swatch|color-swatch-picker)$/
  )
  if (form) {
    const owner = entries.find(({ slug }) => slug === form[1])?.owner
    if (owner && isComponentId(owner)) {
      const section = ["number-stepper", "autocomplete", "color-area"].includes(
        form[1]
      )
        ? "example"
        : form[1] === "color-slider"
          ? "navigation"
          : "usage"
      redirect(`${catalog[owner].href}#${section}`)
    }
  }
  const temporal = path.match(
    /^\/components\/(?:view\/)?(range-calendar|date-field|date-range-picker)$/
  )
  if (temporal) {
    const owner = entries.find(({ slug }) => slug === temporal[1])?.owner
    if (owner && isComponentId(owner)) {
      const section = temporal[1] === "date-field" ? "example" : "usage"
      redirect(`${catalog[owner].href}#${section}`)
    }
  }
  const metrics = path.match(
    /^\/components\/(?:view\/)?(number-roll|kpi-group|trend-chip)$/
  )
  if (metrics) {
    const owner = entries.find(({ slug }) => slug === metrics[1])?.owner
    if (owner && isComponentId(owner)) {
      const section =
        metrics[1] === "number-roll"
          ? "example"
          : metrics[1] === "kpi-group"
            ? "navigation"
            : "usage"
      redirect(`${catalog[owner].href}#${section}`)
    }
  }
  const chart = path.match(
    /^\/components\/(?:view\/)?(area-chart|composed-chart|chart-tooltip|radial-chart)$/
  )
  if (chart) {
    const slug = chart[1]
    const owner = slug === "radial-chart" ? "pie-chart" : "line-chart"
    const section =
      slug === "area-chart"
        ? "usage"
        : slug === "chart-tooltip"
          ? "example"
          : "navigation"
    redirect(`${catalog[owner].href}#${section}`)
  }
  const media = path.match(/^\/components\/(?:view\/)?([^/]+)$/)
  const target = media && mediaRoutes.get(media[1])
  if (target) redirect(`/components/view/${target}`)
  if (!retired.has(path)) notFound()
  redirect("/components")
}
