import type { Route } from "next"

import { catalog as documentation } from "@/features/playground/catalog"

export function detailPath(tab: "components" | "blocks", slug: string): Route {
  if (slug.startsWith("scenario-"))
    return ("/components?component=" + slug) as Route
  if (tab === "components" && Object.hasOwn(documentation, slug))
    return ("/components/" + slug) as Route
  return (
    tab === "blocks"
      ? "/components/blocks/" + slug.replace(/^block-/, "")
      : "/components/view/" + slug
  ) as Route
}
