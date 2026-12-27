"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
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
  const [edges, setEdges] = useState({
    start: false,
    end: false,
    overflow: false,
  })
  const active = value || "all"

  useLayoutEffect(() => {
    const view = rail.current
    const track = list.current
    const container = view?.closest<HTMLElement>(".showcase-categories")
    if (!view || !track || !container) return
    function update() {
      if (!view || !track || !container) return
      // Measure the full row, not the space left after the menu takes its share.
      const overflow = track.scrollWidth > container.clientWidth + 1
      const start = view.scrollLeft > 1
      const end = view.scrollLeft + view.clientWidth < view.scrollWidth - 1
      setEdges((prev) =>
        prev.start === start && prev.end === end && prev.overflow === overflow
          ? prev
          : { start, end, overflow }
      )
    }
    // Reveal only within the horizontal rail: a deep link or history change
    // must not scroll the document away from its restored card.
    const reveal = () => {
      const selected = track.querySelector<HTMLElement>(
        '[aria-selected="true"]'
      )
      if (!selected) return
      const tab = selected.getBoundingClientRect()
      const bounds = view.getBoundingClientRect()
      const inset = Math.max(0, Math.min(44, (bounds.width - tab.width) / 2))
      if (tab.left < bounds.left + inset)
        view.scrollBy({
          left: tab.left - bounds.left - inset,
          behavior: "instant",
        })
      else if (tab.right > bounds.right - inset)
        view.scrollBy({
          left: tab.right - bounds.right + inset,
          behavior: "instant",
        })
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
    resize.observe(container)
    view.addEventListener("scroll", update, { passive: true })
    return () => {
      view.removeEventListener("scroll", update)
      resize.disconnect()
    }
  }, [active, categories, edges.overflow])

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
  const choices = ["all", ...categories]
  const choose = (next: string) => onChange(next === "all" ? null : next)
  return (
    <Tabs className="min-w-0 gap-0" value={active} onValueChange={choose}>
      <div
        className="showcase-categories"
        data-start={edges.start}
        data-end={edges.end}
      >
        <div className="relative min-w-0 flex-1">
          <div ref={rail} className="category-rail">
            <TabsList
              ref={list}
              aria-label={label}
              className="w-max max-w-none gap-1 overflow-visible rounded-none bg-transparent p-0 xl:gap-0.5"
            >
              {choices.map((category) => (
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
        {edges.overflow && (
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="전체 분류 보기"
              title="전체 분류 보기"
              className="inline-flex size-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-muted text-[13px] font-medium transition-colors hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=open]:bg-foreground/10 md:h-9 md:w-auto md:px-3.5"
            >
              <LayoutGrid className="size-4" aria-hidden />
              <span className="max-md:sr-only">전체 분류</span>
              <ChevronDown className="size-3.5 max-md:hidden" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              aria-label={label}
              aria-labelledby={undefined}
              align="end"
              sideOffset={8}
              collisionPadding={12}
              className="max-h-[min(28rem,var(--radix-dropdown-menu-content-available-height))] w-56 max-w-[calc(100vw_-_1.5rem)] overscroll-contain"
            >
              <DropdownMenuRadioGroup value={active} onValueChange={choose}>
                {choices.map((category) => (
                  <DropdownMenuRadioItem
                    value={category}
                    key={category}
                    aria-description={(counts.get(category) ?? 0) + "개"}
                    className="min-h-10 justify-between gap-4 data-[state=checked]:font-semibold"
                  >
                    {category === "all" ? "전체" : category}
                    <span
                      aria-hidden
                      className="text-xs text-muted-foreground tabular-nums"
                    >
                      {counts.get(category) ?? 0}
                    </span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
      <TabsContent ref={content} value={active} tabIndex={-1} className="mt-4">
        {children}
      </TabsContent>
    </Tabs>
  )
}
