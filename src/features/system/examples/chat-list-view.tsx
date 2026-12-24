"use client"

import { useState } from "react"

import { ChatListView } from "@/components/ui/chat-input"

const list = [
  {
    id: "one",
    title: "제품 출시 준비",
    excerpt: "출시 체크리스트를 정리했어요.",
    time: "2시간 전",
  },
  {
    id: "two",
    title: "고객 피드백 검토",
    excerpt: "이번 달에 많이 나온 의견",
    time: "어제",
  },
  {
    id: "three",
    title: "문장 다듬기",
    excerpt: "온보딩 첫 화면 카피",
    time: "월요일",
  },
]
export default function Example() {
  const [items, setItems] = useState(list)
  const [active, setActive] = useState("one")
  return (
    <ChatListView
      className="max-w-sm"
      items={items}
      active={active}
      onSelect={setActive}
      onRemove={(id) => {
        setItems(items.filter((i) => i.id !== id))
        if (active === id) setActive("")
      }}
    />
  )
}
