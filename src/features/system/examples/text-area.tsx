"use client"

import { useState } from "react"

import { Textarea } from "@/components/ui/textarea"

export default function Example() {
  const [value, setValue] = useState("")
  return (
    <label className="grid w-full max-w-64 gap-2 text-sm">
      짧은 소개
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="팀원에게 전할 메모를 남겨 보세요."
        rows={2}
        maxLength={120}
        className="max-h-36"
      />
      <span
        aria-hidden
        className="text-right text-xs text-muted-foreground tabular-nums"
      >
        {value.length}/120
      </span>
    </label>
  )
}
