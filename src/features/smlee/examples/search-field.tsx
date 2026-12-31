"use client"

import { useState } from "react"

import { SearchField } from "@/features/smlee/components/search-field"

const records = [
  ["밤의 강", "재즈"],
  ["해변에서", "포크"],
  ["새벽 산책", "재즈"],
  ["오후 연습", "클래식"],
  ["작은 정원", "포크"],
]
export default function Example() {
  const [value, setValue] = useState(""),
    [query, setQuery] = useState("")
  const results = records.filter((row) => row.join(" ").includes(query.trim()))
  return (
    <div className="smlee-search-field-library">
      <SearchField
        label="소장 음반"
        value={value}
        onChange={setValue}
        onSearch={setQuery}
        count={results.length}
      />
      <ul>
        {results.map(([title, genre]) => (
          <li key={title}>
            {title}
            <small>{genre}</small>
          </li>
        ))}
      </ul>
    </div>
  )
}
