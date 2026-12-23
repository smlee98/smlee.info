"use client"

import { Typography } from "@/components/ui/typography-text"

export default function Example() {
  return (
    <article className="max-w-64 space-y-1.5">
      <Typography as="h2">작은 변화의 시작</Typography>
      <Typography>
        저장할 때 <Typography as="code">Button</Typography>이 달라져요.
      </Typography>
      <Typography as="small">2026년 12월 23일</Typography>
    </article>
  )
}
