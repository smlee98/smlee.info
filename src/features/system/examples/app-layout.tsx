"use client"

import { useState } from "react"
import { CalendarDays, LayoutGrid, PanelLeft, Settings } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

const titles = ["회의 자료 정리", "새 글 검토", "주간 일정 공유"]
const sections = [
  { label: "요약", Icon: LayoutGrid, message: "" },
  { label: "일정", Icon: CalendarDays, message: "오늘 일정은 없어요." },
  { label: "설정", Icon: Settings, message: "작업 공간을 관리할 수 있어요." },
]
export default function Example() {
  const [expanded, toggle] = useState(true)
  const [active, setActive] = useState(0)
  const [tasks, setTasks] = useState(titles)
  const current = sections[active]
  return (
    <section
      aria-label="작업 공간"
      className="grid h-52 w-full max-w-md grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)] overflow-hidden rounded-2xl bg-popover text-popover-foreground ring-1 ring-border"
    >
      <nav
        aria-label="작업 공간 메뉴"
        className="flex min-h-0 flex-col gap-1 overflow-y-auto overscroll-contain border-e bg-muted/50 p-2"
      >
        <Button
          variant="ghost"
          size="icon-sm"
          className="shrink-0 pointer-coarse:size-10"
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
            className={
              expanded
                ? "shrink-0 justify-start pointer-coarse:h-10"
                : "shrink-0 pointer-coarse:size-10"
            }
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
      <div className="flex min-h-0 min-w-0 flex-col">
        <header className="px-3 pt-3 pb-2">
          <h3 className="text-sm font-semibold">{current.label}</h3>
          <p
            role="status"
            className="mt-1 text-xs/5 break-keep text-muted-foreground"
          >
            {active === 0
              ? tasks.length
                ? "새 작업 " + tasks.length + "개가 있어요."
                : "남은 작업이 없어요."
              : current.message}
          </p>
        </header>
        {active === 0 && (
          <ul
            aria-label="새 작업"
            className="min-h-0 divide-y divide-border/60 overflow-y-auto overscroll-contain px-3 pb-2"
          >
            {titles.map((label) => (
              <li key={label}>
                <label className="flex min-h-11 items-center gap-2 py-1.5 text-xs leading-5 break-keep">
                  <Checkbox
                    aria-label={label}
                    checked={!tasks.includes(label)}
                    onCheckedChange={(value) =>
                      setTasks((items) =>
                        value
                          ? items.filter((item) => item !== label)
                          : [...items, label]
                      )
                    }
                  />
                  <span
                    className={
                      tasks.includes(label)
                        ? undefined
                        : "text-muted-foreground line-through"
                    }
                  >
                    {label}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
