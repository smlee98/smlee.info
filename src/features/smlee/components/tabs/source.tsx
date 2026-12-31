// Adapted from src/components/ui/tabs.tsx
"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import type { TabsProps } from "./props"

import "./style.css"

function TabsRoot({
  orientation = "horizontal",
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      orientation={orientation}
      className={className}
      {...props}
    />
  )
}

function TabsList({
  variant = "default",
  className,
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
      ":scope > [data-slot='smlee-tabs-indicator']"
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
      data-slot="smlee-tabs-list"
      data-variant={variant}
      data-custom-trigger={asChild || undefined}
      className={className}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          <span hidden aria-hidden="true" data-slot="smlee-tabs-indicator" />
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
      className={className}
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
      className={className}
      {...props}
    />
  )
}

export { TabsRoot, TabsContent, TabsList, TabsTrigger }

export function Tabs({ items, active, onChange, vertical, label }: TabsProps) {
  return (
    <TabsRoot
      className="smlee-tabs"
      data-vertical={vertical}
      value={active}
      onValueChange={onChange}
      orientation={vertical ? "vertical" : "horizontal"}
      activationMode="manual"
    >
      <TabsList aria-label={label} variant="line">
        {items.map((item) => (
          <TabsTrigger key={item.id} value={item.id}>
            {item.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsContent
          key={item.id}
          value={item.id}
          forceMount
          hidden={item.id !== active}
        >
          {item.content}
        </TabsContent>
      ))}
    </TabsRoot>
  )
}
