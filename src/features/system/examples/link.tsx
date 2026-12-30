"use client"

import { useId, useState } from "react"

export default function Example() {
  const id = useId()
  const [visible, show] = useState(false)
  return (
    <div className="grid gap-2">
      <p className="max-w-60 text-[15px] leading-7 text-balance break-keep text-muted-foreground">
        처음이라면{" "}
        <a
          href={"#" + id}
          onClick={(event) => {
            event.preventDefault()
            show(true)
            requestAnimationFrame(() => document.getElementById(id)?.focus())
          }}
          className="inline rounded-sm box-decoration-clone px-1 font-medium text-[var(--ui-secondary-fg,var(--primary))] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-1"
        >
          버튼 사용법과 상황에 맞는 이름 짓기
        </a>
        부터 살펴보세요. 더 자세한 내용은{" "}
        <a
          className="font-medium underline underline-offset-4"
          href="https://www.w3.org/WAI/ARIA/apg/patterns/button/"
          target="_blank"
          rel="noopener noreferrer"
        >
          W3C 버튼 안내 (새 창)
        </a>
        에서 볼 수 있어요.
      </p>
      <p
        id={id}
        tabIndex={-1}
        role="status"
        className="max-w-60 border-s-2 border-primary py-1 ps-3 text-[14px] leading-5 text-muted-foreground"
        hidden={!visible}
      >
        한 버튼에는 한 가지 행동만 담아요. 다음에 일어날 일을 이름에 적어
        보세요.
      </p>
    </div>
  )
}
