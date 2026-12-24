import type { Route } from "next"

export function detailPath(tab: "components" | "blocks", slug: string): Route {
  return (
    tab === "blocks"
      ? "/components/blocks/" + slug.replace(/^block-/, "")
      : "/components/view/" + slug
  ) as Route
}
