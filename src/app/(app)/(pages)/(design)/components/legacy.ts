import { notFound, redirect } from "next/navigation"

import { catalog, isComponentId } from "@/config/component-menu"
import { entries } from "@/features/smlee/catalog"

const retired = new Set([
  "/components/blocks",
  "/components/interactions",
  "/components/templates",
  ...entries.map(({ path }) => path),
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
  if (!retired.has(path)) notFound()
  redirect("/components")
}
