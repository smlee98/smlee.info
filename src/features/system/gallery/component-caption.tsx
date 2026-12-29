import { ArrowUpRight } from "lucide-react"

import { SearchLabel } from "@/features/system/search/search-label"

export function ComponentCaption({
  name,
  query = "",
}: {
  name: string
  query?: string
}) {
  return (
    <>
      <span lang="en" className="min-w-0 wrap-anywhere">
        <SearchLabel text={name} query={query} />
      </span>
      <ArrowUpRight size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
    </>
  )
}
