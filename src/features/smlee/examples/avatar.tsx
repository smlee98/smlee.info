"use client"

import { useState } from "react"

import { Avatar } from "@/features/smlee/components/avatar"

export default function Example({ sample }: { sample: string }) {
  const [open, set] = useState(false)
  const people = [
    "한솔",
    "윤하",
    "이루",
    "지완",
    "유빈",
    "재은",
    "해민",
    "상윤",
  ]
    .slice(0, sample === "avatar-group" ? 8 : 1)
    .map((name) => ({ name }))
  return (
    <div className="smlee-stack">
      <div className="smlee-row">
        <Avatar people={people} onOpen={() => set(!open)} />
        <strong>합창단 {people.length}명</strong>
      </div>
      {open && (
        <ol>
          {people.map((x) => (
            <li key={x.name}>{x.name}</li>
          ))}
        </ol>
      )}
    </div>
  )
}
