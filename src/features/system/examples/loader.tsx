"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/chat-format"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const variants = [
  ["ring", "링"],
  ["dots", "점"],
  ["pulse", "펄스"],
  ["skeleton", "스켈레톤"],
] as const
type Variant = (typeof variants)[number][0]

export default function Example() {
  const [variant, setVariant] = useState<Variant>("dots")
  const [active, setActive] = useState(false)
  return (
    <div className="grid w-full max-w-68 justify-items-center gap-2.5">
      <div className="grid h-16 w-full place-items-center border-b border-border/65">
        <Loader
          active={active}
          variant={variant}
          label={active ? "작업 중" : "정지된 로더 예시"}
        />
      </div>
      <ToggleGroup
        type="single"
        size="sm"
        aria-label="로더 모양"
        value={variant}
        onValueChange={(value) => {
          const next = variants.find(([id]) => id === value)
          if (next) setVariant(next[0])
        }}
      >
        {variants.map(([id, label]) => (
          <ToggleGroupItem value={id} key={id}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Button size="xs" variant="secondary" onClick={() => setActive(!active)}>
        {active ? "정지" : "시연 시작"}
      </Button>
    </div>
  )
}
