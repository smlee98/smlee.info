"use client"

import { useId, useState } from "react"

import { ChatSource } from "@/components/ui/chat-content"

const sources = [
  {
    name: "React API",
    description: "React 공식 문서",
    note: "컴포넌트의 메모리는 상태로 관리해요.",
  },
  {
    name: "Radix Primitives",
    description: "접근 가능한 UI 프리미티브",
    note: "기본 프리미티브가 키보드와 초점 이동을 관리해요.",
  },
]

export default function Example() {
  const id = useId()
  const [selected, select] = useState<number>()
  return (
    <div
      className="grid w-full max-w-64 min-w-0 gap-3"
      onClick={(event) => {
        if (!(event.target instanceof Element)) return
        const href = event.target.closest("a")?.getAttribute("href")
        const index = sources.findIndex((_, i) => href === "#" + id + "-" + i)
        if (index < 0) return
        event.preventDefault()
        select(index)
      }}
    >
      <p className="text-sm leading-6 break-keep">
        선택한 항목은 React 상태에 저장하고, 키보드 초점 이동은 Radix에 맡겨요.
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        {sources.map(({ name, description }, i) => (
          <ChatSource key={name} href={"#" + id + "-" + i} name={name}>
            {description}
          </ChatSource>
        ))}
      </div>
      {sources.map(({ name, note }, i) => (
        <p
          key={name}
          id={id + "-" + i}
          hidden={selected !== i}
          role="status"
          className="max-w-60 border-s-2 border-border ps-2.5 text-[13px] leading-5 text-muted-foreground"
        >
          {note}
        </p>
      ))}
    </div>
  )
}
