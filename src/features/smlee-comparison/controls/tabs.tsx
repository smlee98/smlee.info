"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"

import { useGesture } from "./gesture"
import styles from "./tabs.module.css"
import { cn } from "./utils"

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn(styles.root, className)}
      {...props}
    />
  )
}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & {
  variant?: "default" | "line"
}) {
  const list = React.useRef<HTMLDivElement>(null)
  const pressed = React.useRef<HTMLButtonElement | null>(null)
  const gesture = useGesture<HTMLDivElement>(false)
  const filled = variant === "default"
  const restore = React.useRef<() => void>(() => {})
  React.useLayoutEffect(() => {
    const node = list.current
    if (!node) return
    function measure() {
      const active = node?.querySelector<HTMLButtonElement>(
        '[role="tab"][aria-selected="true"]'
      )
      if (!active || !node) return
      const vertical = node.dataset.orientation === "vertical"
      const start = vertical ? active.offsetTop : active.offsetLeft
      const length = vertical ? active.offsetHeight : active.offsetWidth
      const end =
        (vertical ? node.clientHeight : node.clientWidth) - start - length
      if (filled) {
        node.style.setProperty("--length", length + "px")
        node.style.setProperty("--start", start + "px")
        return
      }
      const marker = node.firstElementChild?.getBoundingClientRect()
      const box = node.getBoundingClientRect()
      const center = marker
        ? vertical
          ? marker.top - box.top + marker.height / 2
          : marker.left - box.left + marker.width / 2
        : start + length / 2
      node.dataset.forward = String(start + length / 2 > center)
      node.style.setProperty("--start", start + "px")
      node.style.setProperty("--end", end + "px")
    }
    restore.current = measure
    measure()
    node.firstElementChild?.getBoundingClientRect()
    node.dataset.ready = ""
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    const selection = new MutationObserver(measure)
    selection.observe(node, {
      attributes: true,
      attributeFilter: ["aria-selected"],
      subtree: true,
    })
    return () => {
      observer.disconnect()
      selection.disconnect()
    }
  }, [filled])

  function cancel() {
    pressed.current?.removeAttribute("data-pressed")
    pressed.current = null
    if (list.current) delete list.current.dataset.dragging
    restore.current()
  }

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(styles.list, className)}
      ref={list}
      onPointerDown={(event) => {
        const target = (event.target as Element).closest<HTMLButtonElement>(
          '[role="tab"]:enabled'
        )
        if (!target || event.ctrlKey || !gesture.start(event, cancel)) return
        event.preventDefault()
        pressed.current = target
        if (!filled) target.dataset.pressed = ""
      }}
      onPointerMove={(event) => {
        const contact = gesture.move(event)
        if (!filled || !contact?.dragging) return
        const node = event.currentTarget
        const box = node.getBoundingClientRect()
        const vertical = node.dataset.orientation === "vertical"
        const length = node.firstElementChild?.getBoundingClientRect()
        if (!length) return
        const size = vertical ? length.height : length.width
        const position = vertical
          ? event.clientY - box.top
          : event.clientX - box.left
        const end = (vertical ? box.height : box.width) - size - 4
        node.dataset.dragging = ""
        node.style.setProperty(
          "--start",
          Math.max(4, Math.min(end, position - size / 2)) + "px"
        )
      }}
      onPointerUp={(event) => {
        if (!gesture.finish(event)) return
        const target = pressed.current
        const hit = document.elementFromPoint(event.clientX, event.clientY)
        const next = filled
          ? hit?.closest<HTMLButtonElement>('[role="tab"]:enabled')
          : target
        cancel()
        if (next && event.currentTarget.contains(next) && next.contains(hit)) {
          next.focus({ preventScroll: true })
          if (next.getAttribute("aria-selected") !== "true") next.click()
        }
      }}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
      onKeyDownCapture={gesture.cancel}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) gesture.cancel()
      }}
      {...props}
    >
      <span aria-hidden className={styles.indicator} />
      {children}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({
  className,
  onClick,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(styles.trigger, className)}
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && event.detail === 0)
          event.currentTarget.focus()
      }}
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
      forceMount
      className={cn(styles.content, className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
