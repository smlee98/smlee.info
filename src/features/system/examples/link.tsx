"use client"

import { ArrowUpRight } from "lucide-react"

export default function Example() {
  return (
    <p className="max-w-60 text-center text-sm leading-6 text-muted-foreground">
      처음이라면{" "}
      <a
        href="?component=button"
        className="inline-flex items-center gap-0.5 rounded-sm font-medium text-[var(--ui-secondary-fg,var(--primary))] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-3"
      >
        버튼 사용법
        <ArrowUpRight className="size-3.5" aria-hidden />
      </a>
      부터 살펴보세요.
    </p>
  )
}
