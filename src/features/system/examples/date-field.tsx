"use client"

import { DateField } from "@/components/ui/date-picker"

export default function Example() {
  return (
    <div className="grid w-full max-w-64 gap-2">
      <DateField
        label="발행일"
        defaultValue="2026-12-23"
        aria-describedby="publish-date-hint"
      />
      <p id="publish-date-hint" className="text-xs text-muted-foreground">
        연도, 월, 일 순서로 입력해 주세요.
      </p>
    </div>
  )
}
