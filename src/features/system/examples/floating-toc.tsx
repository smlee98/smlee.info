"use client"

import { useId, useMemo, useRef, useState } from "react"

const parts = ["개요", "설치", "사용 방법"]
const summaries = [
  "작업에 필요한 화면과 도구를 한곳에서 확인해요.",
  "설치한 컴포넌트는 프로젝트에서 바로 편집할 수 있어요.",
  "어떤 값을 전달하고 무엇이 바뀌는지 먼저 확인하세요.",
]
export default function Example() {
  const id = useId(),
    container = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const ids = useMemo(() => parts.map((_, i) => id + "-" + i), [id])
  return (
    <div className="flex w-full max-w-64 gap-2">
      <div
        ref={container}
        className="h-36 flex-1 overflow-auto rounded-2xl border bg-popover px-3"
        tabIndex={0}
        aria-label="문서"
        onScroll={(e) => {
          const root = e.currentTarget
          const top = root.getBoundingClientRect().top
          setActive(
            ids.reduce(
              (current, section, i) =>
                (document.getElementById(section)?.getBoundingClientRect()
                  .top ?? Infinity) <=
                top + 22
                  ? i
                  : current,
              0
            )
          )
        }}
      >
        {parts.map((label, i) => (
          <section key={label} id={ids[i]} className="h-34 py-4 text-sm">
            <h3 className="font-semibold">{label}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{summaries[i]}</p>
          </section>
        ))}
      </div>
      <nav className="w-17 shrink-0 text-xs" aria-label="목차">
        {parts.map((label, i) => (
          <a
            href={"#" + ids[i]}
            key={label}
            aria-current={active === i ? "location" : undefined}
            className="block rounded-lg px-1.5 py-2 text-muted-foreground aria-current:bg-background aria-current:text-foreground"
            onClick={(e) => {
              e.preventDefault()
              const root = container.current
              const section = document.getElementById(ids[i])
              if (root && section) {
                root.scrollTop +=
                  section.getBoundingClientRect().top -
                  root.getBoundingClientRect().top
                setActive(i)
              }
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  )
}
