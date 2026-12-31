"use client"

import { useState } from "react"

import { Select } from "@/features/smlee/components/select"

export default function Example({ sample }: { sample: string }) {
  const [value, setValue] = useState("목요일"),
    inline = sample === "inline-select",
    cell = sample === "cell-select"
  const menu = (
    <Select
      value={value}
      onChange={setValue}
      options={["목요일", "금요일", "토요일"].map((id) => ({ id, label: id }))}
      label="수거 요일"
      native={sample === "native-select"}
      inline={inline}
      confirm={!inline}
    />
  )
  return (
    <div className="smlee-select-example">
      <strong>분리수거 일정</strong>
      {inline ? (
        <div>매주 {menu}에 수거해요.</div>
      ) : cell ? (
        <div className="smlee-row">수거 요일 {menu}</div>
      ) : (
        menu
      )}
      {!inline && <output>매주 {value} 저녁에 내놓아 주세요.</output>}
    </div>
  )
}
