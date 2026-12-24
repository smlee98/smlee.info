"use client"

import { useState } from "react"

import { Textarea } from "@/components/ui/textarea"

export default function Example({
  rows = 2,
  maxLength = 120,
  disabled = false,
}: { rows?: 2 | 3 | 4; maxLength?: 120 | 60 | 240; disabled?: boolean } = {}) {
  const [value, setValue] = useState("")
  return (
    <label className="grid w-full max-w-64 gap-2 text-sm">
      짧은 소개
      <Textarea
        value={value.slice(0, maxLength)}
        disabled={disabled}
        onChange={(e) => setValue(e.target.value)}
        placeholder="팀원에게 전할 메모를 남겨 보세요."
        rows={rows}
        maxLength={maxLength}
        className="max-h-36"
      />
      <span
        aria-hidden
        className="text-right text-xs text-muted-foreground tabular-nums"
      >
        {Math.min(value.length, maxLength)}/{maxLength}
      </span>
    </label>
  )
}
