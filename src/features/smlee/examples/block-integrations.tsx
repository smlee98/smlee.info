"use client"

import { useState } from "react"

import { IntegrationsFlow } from "@/features/smlee/blocks/block-integrations"

export default function Example() {
  const [tools, setTools] = useState([
    {
      id: "calendar",
      name: "공유 달력",
      scopes: ["일정 읽기 · 회의 시각 확인", "참여자 읽기 · 초대 명단 확인"],
      impact: "연결을 끊으면 새 회의가 자동으로 추가되지 않아요.",
      connected: false,
    },
    {
      id: "drive",
      name: "사진 보관함",
      scopes: ["사진 읽기 · 앨범 표지 표시"],
      impact: "연결을 끊으면 새 사진을 불러오지 못해요.",
      connected: true,
    },
  ])
  const change = (id: string, connected: boolean) =>
    setTools((prev) => prev.map((t) => (t.id === id ? { ...t, connected } : t)))
  return (
    <IntegrationsFlow
      tools={tools}
      onConnect={async (id) => change(id, true)}
      onDisconnect={async (id) => change(id, false)}
    />
  )
}
