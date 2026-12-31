"use client"

import { useState } from "react"

import { ListBox } from "@/features/smlee/components/list-box"

export default function Example() {
  const [selected, setSelected] = useState(["봄", "여름"])
  return (
    <div className="smlee-list-box-works">
      <ListBox
        label="전시 출품작"
        multiple
        selected={selected}
        onChange={setSelected}
        items={["봄", "여름", "가을", "겨울"].map((id) => ({
          id,
          label: id + "의 정원",
          disabled: id === "겨울",
        }))}
      />
    </div>
  )
}
