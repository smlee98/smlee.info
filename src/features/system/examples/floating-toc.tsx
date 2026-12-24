"use client"

import { useId, useRef, useState } from "react"

const chapters = [
  { label: "개요", text: "작업에 필요한 화면과 도구를 한곳에서 확인해요." },
  {
    label: "설치",
    text: "설치한 컴포넌트는 프로젝트에서 바로 편집할 수 있어요.",
  },
  {
    label: "사용 방법",
    text: "전달한 값에 따라 어떤 상태가 바뀌는지 확인해요.",
  },
]

export default function Example() {
  const id = useId()
  const container = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const chapterId = (index: number) => id + "-" + index
  return (
    <div className="w-full max-w-72 overflow-hidden rounded-2xl border border-border/70 bg-popover shadow-(--ui-shadow-card)">
      <p className="border-b border-border/70 px-3 py-2.5 text-xs font-medium text-muted-foreground">
        컴포넌트 가이드
      </p>
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_5rem]">
        <div
          ref={container}
          className="h-36 snap-y snap-proximity overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          tabIndex={0}
          aria-label="문서"
          onScroll={(e) => {
            const root = e.currentTarget
            const top = root.getBoundingClientRect().top
            setActive(
              Array.from(root.children).reduce(
                (current, section, i) =>
                  section.getBoundingClientRect().top <= top + 24 ? i : current,
                0
              )
            )
          }}
        >
          {chapters.map(({ label, text }, i) => (
            <section
              key={label}
              id={chapterId(i)}
              className="min-h-full snap-start space-y-2 px-3 py-4 text-sm"
            >
              <p className="text-xs font-medium text-muted-foreground tabular-nums">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="font-semibold">{label}</h3>
              <p className="text-xs leading-5 text-muted-foreground">{text}</p>
            </section>
          ))}
        </div>
        <nav
          className="grid content-start gap-1 border-s border-border/70 p-1.5 text-xs"
          aria-label="목차"
        >
          {chapters.map(({ label }, i) => (
            <a
              href={"#" + chapterId(i)}
              key={label}
              aria-current={active === i ? "location" : undefined}
              className="block rounded-lg px-2 py-2 font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current=location]:bg-muted aria-[current=location]:text-foreground motion-reduce:transition-none"
              onClick={(e) => {
                e.preventDefault()
                const root = container.current
                const section = root?.children[i]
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
    </div>
  )
}
