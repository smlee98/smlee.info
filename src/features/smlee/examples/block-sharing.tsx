"use client"

import { useState } from "react"

import { SharingFlow } from "@/features/smlee/blocks/block-sharing"

export default function Example() {
  const [people, setPeople] = useState([
    { id: "a", name: "현우", role: "편집자" },
    { id: "b", name: "지윤", role: "" },
    { id: "c", name: "연지", role: "" },
  ])
  return (
    <SharingFlow
      resource="주간 회의 자료"
      people={people}
      link="회의 자료 · 06월 18일"
      onGrant={async (id, role) =>
        setPeople((prev) => prev.map((p) => (p.id === id ? { ...p, role } : p)))
      }
      onCopy={async (text) => navigator.clipboard.writeText(text)}
    />
  )
}
