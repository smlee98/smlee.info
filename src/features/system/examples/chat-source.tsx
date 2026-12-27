"use client"

import { useId, useState } from "react"

import { ChatSource } from "@/components/ui/chat-content"

const sources = [
  {
    name: "React API",
    domain: "react.dev",
    description: "React 공식 문서",
    note: "컴포넌트의 메모리는 상태로 관리해요.",
  },
  {
    name: "Radix Primitives",
    domain: "radix-ui.com",
    description: "접근 가능한 UI 프리미티브",
    note: "기본 프리미티브가 키보드와 초점 이동을 관리해요.",
  },
]

export default function Example() {
  const id = useId()
  const [selected, select] = useState<number>()
  const [active, activate] = useState<number>()
  function source(index: number, inline = false) {
    const { name, domain, description } = sources[index]
    return (
      <ChatSource
        name={name}
        href={"#" + id + "-" + index}
        domain={domain}
        citation={inline ? index + 1 : undefined}
        onOpenChange={(open) =>
          activate((current) =>
            open ? index : current === index ? undefined : current
          )
        }
      >
        {description}
      </ChatSource>
    )
  }
  return (
    <div
      className="grid w-full max-w-72 min-w-0 gap-3"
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
        선택한 항목은 React 상태에 저장해요.{source(0, true)} 키보드 초점 이동은
        Radix에 맡겨요.{source(1, true)}
      </p>
      <ol className="grid gap-1" aria-label="인용한 자료">
        {sources.map(({ name, domain }, i) => (
          <li
            key={name}
            data-active={active === i}
            className="flex items-start gap-1 rounded-xl px-2 py-1.5 text-xs data-[active=true]:bg-[var(--ui-action,var(--primary))]/10"
          >
            <span className="grid size-7 place-items-center text-muted-foreground tabular-nums">
              {i + 1}
            </span>
            <div className="grid justify-items-start gap-0.5">
              {source(i)}
              <span className="px-2 text-muted-foreground">{domain}</span>
            </div>
          </li>
        ))}
      </ol>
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
