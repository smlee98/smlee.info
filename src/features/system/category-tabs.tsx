"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Props = {
  label: string
  categories: readonly string[]
  counts: ReadonlyMap<string, number>
  value: string
  onChange: (category: string | null) => void
  children: ReactNode
}

export function CategoryTabs({
  label,
  categories,
  counts,
  value,
  onChange,
  children,
}: Props) {
  const rail = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: false })
  const active = value || "all"

  useLayoutEffect(() => {
    const view = rail.current
    const track = list.current
    if (!view || !track) return
    function update() {
      if (!view) return
      const start = view.scrollLeft > 1
      const end = view.scrollLeft + view.clientWidth < view.scrollWidth - 1
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end }
      )
    }
    // Reveal only within the horizontal rail: a deep link or history change
    // must not scroll the document away from its restored card.
    const reveal = () => {
      const selected = track.querySelector<HTMLElement>(
        '[aria-selected="true"]'
      )
      if (!selected) return
      const left = selected.offsetLeft
      const right = left + selected.offsetWidth
      if (left < view.scrollLeft + 40) view.scrollLeft = left - 40
      else if (right > view.scrollLeft + view.clientWidth - 40)
        view.scrollLeft = right - view.clientWidth + 40
      update()
    }
    reveal()
    // The first resize notification follows mount. A parent may already
    // have restored the horizontal position by then.
    let initial = true
    const resize = new ResizeObserver(() => {
      if (initial) update()
      else reveal()
      initial = false
    })
    resize.observe(view)
    resize.observe(track)
    view.addEventListener("scroll", update, { passive: true })
    return () => {
      view.removeEventListener("scroll", update)
      resize.disconnect()
    }
  }, [active, categories])

  useLayoutEffect(() => {
    const panel = content.current
    const track = list.current
    const bar = rail.current
    if (value || !panel || !track || !bar) return
    const sections = panel.querySelectorAll<HTMLElement>(
      "[data-component-group], [data-block-group]"
    )
    const tabs = Array.from(track.querySelectorAll<HTMLElement>('[role="tab"]'))
    // Section heights change as previews load. Re-measure only on resize,
    // not on every frame of a long scroll.
    const entries = Array.from(sections, (section) => {
      const label = section.dataset.componentGroup ?? section.dataset.blockGroup
      const index = categories.indexOf(label ?? "")
      return { section, tab: index < 0 ? undefined : tabs[index + 1], top: 0 }
    })
    let marked: HTMLElement | undefined
    let frame = 0
    function update() {
      frame = 0
      if (!bar || !panel) return
      const line =
        bar.getBoundingClientRect().bottom +
        16 -
        panel.getBoundingClientRect().top
      let next: HTMLElement | undefined
      for (const entry of entries) {
        if (entry.top > line) break
        next = entry.tab
      }
      if (next === marked) return
      marked?.removeAttribute("data-reading")
      next?.setAttribute("data-reading", "")
      marked = next
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const measure = () => {
      const top = panel.getBoundingClientRect().top
      for (const entry of entries)
        entry.top = entry.section.getBoundingClientRect().top - top
      schedule()
    }
    const resize = new ResizeObserver(measure)
    resize.observe(panel)
    for (const section of sections) resize.observe(section)
    window.addEventListener("scroll", schedule, { passive: true })
    measure()
    return () => {
      resize.disconnect()
      window.removeEventListener("scroll", schedule)
      cancelAnimationFrame(frame)
      marked?.removeAttribute("data-reading")
    }
  }, [value, categories, counts])

  function page(direction: number) {
    const view = rail.current
    if (view)
      view.scrollBy({
        left: direction * Math.max(120, view.clientWidth * 0.72),
      })
  }

  if (!categories.length) return children
  return (
    <Tabs
      className="min-w-0 gap-0"
      value={active}
      onValueChange={(next) => onChange(next === "all" ? null : next)}
    >
      <div
        className="showcase-categories"
        data-start={edges.start}
        data-end={edges.end}
      >
        <div ref={rail} className="category-rail">
          <TabsList
            ref={list}
            aria-label={label}
            className="w-max max-w-none gap-1 overflow-visible rounded-none bg-transparent p-0 xl:gap-0.5"
          >
            {["all", ...categories].map((category) => (
              <TabsTrigger
                key={category}
                value={category}
                aria-description={(counts.get(category) ?? 0) + "개"}
                className="h-9 gap-1.5 px-3.5 font-medium data-[state=active]:font-semibold data-[state=active]:text-[var(--ui-secondary-fg,var(--foreground))] data-[state=inactive]:hover:bg-muted/70 xl:px-2.5"
              >
                {category === "all" ? "전체" : category}
                <span
                  aria-hidden="true"
                  className="text-xs font-medium tracking-normal tabular-nums"
                >
                  {counts.get(category) ?? 0}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <button
          type="button"
          tabIndex={-1}
          aria-label="이전 분류 보기"
          className="category-page left-0"
          hidden={!edges.start}
          onClick={() => page(-1)}
        >
          <ChevronLeft aria-hidden size={16} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          aria-label="다음 분류 보기"
          className="category-page right-0"
          hidden={!edges.end}
          onClick={() => page(1)}
        >
          <ChevronRight aria-hidden size={16} />
        </button>
      </div>
      <TabsContent ref={content} value={active} tabIndex={-1} className="mt-4">
        {children}
      </TabsContent>
    </Tabs>
  )
}
