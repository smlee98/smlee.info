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
  if (!retired.has(path)) notFound()
  redirect("/components")
}
