"use client"

import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { ChatListView, type ChatEntry } from "@/components/ui/chat-input"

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
    unread: true,
  },
  {
    id: "three",
    title: "문장 다듬기",
    excerpt: "온보딩 첫 화면 카피",
    time: "월요일",
  },
]
export default function Example() {
  const [items, setItems] = useState<ChatEntry[]>(list)
  const serial = useRef(0)
  const [active, setActive] = useState("one")
  return (
    <div className="grid w-full max-w-sm gap-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">최근 대화</h3>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            const n = ++serial.current
            setItems((current) => [
              {
                id: "note-" + n,
                title: "새 회의록 " + n,
                excerpt: "공유받은 대화",
                time: "방금",
                unread: true,
              },
              ...current,
            ])
          }}
        >
          공유 대화 받기
        </Button>
      </div>
      <ChatListView
        className="max-w-sm"
        items={items}
        active={active}
        onSelect={(id) => {
          setActive(id)
          setItems(
            items.map((i) => (i.id === id ? { ...i, unread: false } : i))
          )
        }}
        onRemove={(id) => {
          setItems(items.filter((i) => i.id !== id))
          if (active === id) setActive(items.find((i) => i.id !== id)?.id ?? "")
        }}
      />
    </div>
  )
}
