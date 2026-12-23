"use client"

import { useState } from "react"
import { CalendarDays, LayoutGrid, PanelLeft, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"

const sections = [
  { label: "요약", Icon: LayoutGrid, message: "새 작업 3개가 있어요." },
  { label: "일정", Icon: CalendarDays, message: "오늘 일정은 없어요." },
  { label: "설정", Icon: Settings, message: "작업 공간을 관리할 수 있어요." },
]
export default function Example() {
  const [expanded, toggle] = useState(true)
  const [active, setActive] = useState(0)
  return (
    <section
      aria-label="작업 공간"
      className="grid w-full max-w-xl grid-cols-[auto_1fr] overflow-hidden rounded-2xl bg-popover text-popover-foreground ring-1 ring-border"
    >
      <nav
        aria-label="작업 공간 메뉴"
        className="flex flex-col gap-1 border-e bg-muted/50 p-2"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="메뉴 접기 또는 펼치기"
          aria-expanded={expanded}
          onClick={() => toggle(!expanded)}
        >
          <PanelLeft />
        </Button>
        {sections.map(({ label, Icon }, index) => (
          <Button
            key={label}
            size={expanded ? "sm" : "icon-sm"}
            className={expanded ? "justify-start" : undefined}
            variant={active === index ? "secondary" : "ghost"}
            aria-label={label}
            aria-current={active === index ? "page" : undefined}
            onClick={() => setActive(index)}
          >
            <Icon />
            {expanded && label}
          </Button>
        ))}
      </nav>
      <div className="min-w-0 p-4 sm:p-6" aria-live="polite">
        <strong className="text-sm">{sections[active].label}</strong>
        <p className="mt-2 text-sm text-muted-foreground">
          {sections[active].message}
        </p>
      </div>
    </section>
  )
}
