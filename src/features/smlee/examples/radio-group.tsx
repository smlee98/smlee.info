"use client"

import { useState } from "react"

import { RadioGroup } from "@/features/smlee/components/radio-group"

export default function Example({ sample }: { sample: string }) {
  const [hours, setHours] = useState("1"),
    compact = sample === "radio-button-group"
  return (
    <div
      className={
        "smlee-radio-group-studio " +
        (compact ? "smlee-radio-group-buttons" : "")
      }
    >
      <RadioGroup
        label="연습실 이용권"
        value={hours}
        onChange={setHours}
        options={[
          {
            id: "1",
            label: "1시간권",
            note: compact ? undefined : "짧은 개인 연습",
          },
          {
            id: "4",
            label: "4시간권",
            note: compact ? undefined : "합주와 녹음까지",
          },
        ]}
      />
      <output>
        <span>시간당 {hours === "4" ? "8,000" : "10,000"}원</span>
        <b>{hours === "4" ? "32,000" : "10,000"}원</b>
      </output>
    </div>
  )
}
