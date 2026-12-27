"use client"

import { useRef, useState } from "react"
import { useInView, usePageInView } from "motion/react"

import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/chat-format"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const variants = [
  ["ring", "링"],
  ["dots", "점"],
  ["radial", "방사형"],
  ["search", "검색"],
  ["pulse", "펄스"],
  ["skeleton", "스켈레톤"],
] as const
type Variant = (typeof variants)[number][0]

export default function Example() {
  const [variant, setVariant] = useState<Variant>("dots")
  const [active, setActive] = useState(false)
  const region = useRef<HTMLDivElement>(null)
  const visible = useInView(region)
  const foreground = usePageInView()
  return (
    <div
      ref={region}
      className="grid w-full max-w-68 justify-items-center gap-2.5"
    >
      <div className="grid h-16 w-full place-items-center border-b border-border/65">
        <Loader
          active={active && visible && foreground}
          variant={variant}
          label={
            active
              ? variant === "search"
                ? "자료를 찾고 있어요"
                : "작업 중"
              : variant === "search"
                ? "자료 검색"
                : "정지된 로더 예시"
          }
        />
      </div>
      <div className="flex max-w-full items-center gap-2">
        <Select
          value={variant}
          onValueChange={(value) => {
            const next = variants.find(([id]) => id === value)
            if (next) setVariant(next[0])
          }}
        >
          <SelectTrigger size="sm" className="w-28" aria-label="로더 모양">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {variants.map(([id, label]) => (
              <SelectItem value={id} key={id}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          className="min-w-20"
          data-preview-playing={active ? "" : undefined}
          variant="secondary"
          onClick={() => setActive(!active)}
        >
          {active ? "정지" : "시연 시작"}
        </Button>
      </div>
    </div>
  )
}
