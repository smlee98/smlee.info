"use client"

import { useId, useState } from "react"
import { ArrowRight } from "lucide-react"

export default function Example() {
  const id = useId()
  const [visible, show] = useState(false)
  return (
    <div className="grid gap-2">
      <p className="max-w-60 text-center text-sm leading-6 text-muted-foreground">
        처음이라면{" "}
        <a
          href={"#" + id}
          onClick={(event) => {
            event.preventDefault()
            show(true)
          }}
          className="inline-flex items-center gap-0.5 rounded-sm font-medium text-[var(--ui-secondary-fg,var(--primary))] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-3"
        >
          버튼 사용법
          <ArrowRight className="size-3.5" aria-hidden />
        </a>
        부터 살펴보세요.
      </p>
      <p
        id={id}
        role="status"
        className="max-w-60 rounded-xl bg-muted/70 px-3 py-2 text-xs leading-5 text-muted-foreground"
        hidden={!visible}
      >
        한 버튼에는 한 가지 행동만 담아요. 다음에 일어날 일을 이름에 적어
        보세요.
      </p>
    </div>
  )
}
