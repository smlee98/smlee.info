"use client"

import { Typography } from "@/components/ui/typography-text"

export default function Example({
  title = "작은 변화의 시작",
}: { title?: string } = {}) {
  return (
    <article className="grid max-w-64 min-w-0 gap-2">
      <Typography as="h2">{title}</Typography>
      <Typography>
        저장할 때{" "}
        <Typography as="code" className="me-0.5">
          Button
        </Typography>
        이 달라져요.
      </Typography>
      <Typography as="small">
        <time dateTime="2026-12-23">2026년 12월 23일</time>
      </Typography>
    </article>
  )
}
