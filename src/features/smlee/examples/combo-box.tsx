"use client"

import { useState } from "react"

import { ComboBox } from "@/features/smlee/components/combo-box"

export default function Example({ sample }: { sample: string }) {
  const [query, setQuery] = useState(""),
    [values, setValues] = useState(["피아노"])
  return (
    <div className="smlee-combo-box-ensemble">
      <strong>합주 편성</strong>
      <ComboBox
        label="악기 이름"
        query={query}
        onQueryChange={setQuery}
        values={values}
        onChange={setValues}
        options={["피아노", "첼로", "플루트", "클라리넷", "바이올린"]}
        multiple
        allowCreate={sample !== "autocomplete"}
      />
      <output>악기 {values.length}종</output>
    </div>
  )
}
