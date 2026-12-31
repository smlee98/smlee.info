"use client"

import { useState } from "react"

import { ListView } from "@/features/smlee/components/list-view"

export default function Example() {
  const [selected, set] = useState<string[]>([]),
    [query, search] = useState("")
  return (
    <ListView
      multiple
      items={["여울", "한솔", "한솔", "서준"].map((name, i) => ({
        name,
        id: String(i),
        role: ["통역", "통역", "기획", "촬영"][i],
      }))}
      selected={selected}
      onSelect={set}
      query={query}
      onQuery={search}
    />
  )
}
