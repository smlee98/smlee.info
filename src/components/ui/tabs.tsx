"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={cn(
        "flex gap-3",
        orientation === "horizontal" && "flex-col",
        className
      )}
      {...props}
    />
  )
}

function TabsList({
  className,
  variant = "default",
  ref,
  asChild,
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & {
  variant?: "default" | "line"
}) {
  const listRef = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(ref, () => listRef.current!, [])

  React.useLayoutEffect(() => {
    const list = listRef.current
    if (!list || asChild) return
    const indicator = list.querySelector<HTMLElement>(
      ":scope > [data-slot='tabs-indicator']"
    )
    if (!indicator) return
    let previous: HTMLElement | undefined
    let geometry = ""
    const update = () => {
      const active = Array.from(
        list.querySelectorAll<HTMLElement>('[role="tab"][data-state="active"]')
      ).find((tab) => tab.closest('[role="tablist"]') === list)
      if (!active || active.offsetWidth <= 0) {
        indicator.hidden = true
        previous = undefined
        return
      }
      // Preserve fractional glyph widths. offsetLeft/offsetWidth would round both
      // edges independently, visibly shifting the line on long Korean labels.
      const frame = list.getBoundingClientRect()
      const box = active.getBoundingClientRect()
      if (!frame.width || !frame.height) return
      const styles = getComputedStyle(list)
      const scaleX = frame.width / (parseFloat(styles.width) || frame.width)
      const scaleY = frame.height / (parseFloat(styles.height) || frame.height)
      const x =
        (box.left - frame.left) / scaleX + list.scrollLeft - list.clientLeft
      const y = (box.top - frame.top) / scaleY + list.scrollTop - list.clientTop
      const width = box.width / scaleX,
        height = box.height / scaleY
      const vertical = list.dataset.orientation === "vertical"
      const next = [
        x,
        y,
        width,
        height,
        list.clientWidth,
        list.clientHeight,
        vertical,
        variant,
      ].join(":")
      if (previous === active && next === geometry) return
      const animate = previous && previous !== active && !indicator.hidden
      if (animate) {
        const visual = indicator.getBoundingClientRect()
        const front = vertical
          ? (visual.top + visual.height / 2 - frame.top) / scaleY +
            list.scrollTop -
            list.clientTop
          : (visual.left + visual.width / 2 - frame.left) / scaleX +
            list.scrollLeft -
            list.clientLeft
        const distance = Math.abs(
          (vertical ? y + height / 2 : x + width / 2) - front
        )
        indicator.style.setProperty(
          "--tab-trail",
          distance > (vertical ? height : width) * 2 ? "320ms" : "440ms"
        )
        indicator.dataset.direction =
          (vertical ? y + height / 2 : x + width / 2) >= front
            ? "forward"
            : "backward"
      } else {
        delete indicator.dataset.direction
      }
      indicator.style.setProperty("--active-x", x + "px")
      indicator.style.setProperty("--active-y", y + "px")
      indicator.style.setProperty("--active-width", width + "px")
      indicator.style.setProperty("--active-height", height + "px")
      indicator.style.setProperty(
        "--active-right",
        "calc(100% - " + (x + width) + "px)"
      )
      indicator.style.setProperty(
        "--active-bottom",
        "calc(100% - " + (y + height) + "px)"
      )
      indicator.hidden = false
      previous = active
      geometry = next
    }
    const resize = new ResizeObserver(update)
    const observe = () => {
      resize.disconnect()
      resize.observe(list)
      list
        .querySelectorAll('[role="tab"]')
        .forEach((tab) => resize.observe(tab))
    }
    const changes = new MutationObserver((records) => {
      if (records.some((record) => record.type === "childList")) observe()
      update()
    })
    changes.observe(list, {
      attributes: true,
      attributeFilter: ["data-state", "dir", "data-orientation"],
      childList: true,
      subtree: true,
    })
    observe()
    update()
    return () => {
      resize.disconnect()
      changes.disconnect()
    }
  }, [asChild, variant])

  return (
    <TabsPrimitive.List
      ref={listRef}
      asChild={asChild}
      data-slot="tabs-list"
      data-variant={variant}
      data-custom-trigger={asChild || undefined}
      className={cn(
        "group/tablist relative isolate inline-flex w-fit max-w-full items-center gap-0.5 overflow-x-auto p-1 text-muted-foreground data-[orientation=vertical]:shrink-0 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
        variant === "default" ? "rounded-[20px] bg-muted" : "gap-3 p-0",
        className
      )}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span hidden aria-hidden="true" data-slot="tabs-indicator" />
          {children}
        </>
      )}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "relative z-1 inline-flex h-8 shrink-0 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium tracking-[-.3px] whitespace-nowrap transition-colors group-data-[variant=line]/tablist:h-[26px] group-data-[variant=line]/tablist:rounded-sm group-data-[variant=line]/tablist:px-3 group-data-[variant=line]/tablist:pb-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))] disabled:pointer-events-none disabled:opacity-50 data-[state=active]:text-foreground group-data-[custom-trigger=true]/tablist:data-[state=active]:bg-background [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ui-focus,var(--ring))]",
        className
      )}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
