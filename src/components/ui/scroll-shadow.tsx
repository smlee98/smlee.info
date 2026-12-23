"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

export function ScrollShadow({
  orientation = "vertical",
  size = 36,
  style,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  orientation?: "horizontal" | "vertical"
  size?: number
}) {
  const content = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: false })
  const horizontal = orientation === "horizontal"
  useEffect(() => {
    const inner = content.current!
    const root = inner.parentElement!
    function measure() {
      const offset = horizontal ? Math.abs(root.scrollLeft) : root.scrollTop
      const max = horizontal
        ? root.scrollWidth - root.clientWidth
        : root.scrollHeight - root.clientHeight
      const rtl = horizontal && getComputedStyle(root).direction === "rtl"
      const start = (rtl ? max - offset : offset) > 1
      const end = (rtl ? offset : max - offset) > 1
      setEdges((prev) =>
        prev.start === start && prev.end === end ? prev : { start, end }
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(inner)
    root.addEventListener("scroll", measure, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      root.removeEventListener("scroll", measure)
    }
  }, [horizontal])
  const fade = "min(45%, " + Math.max(0, size) + "px)"
  const from = edges.start ? "transparent,#000 " + fade : "#000"
  const to = edges.end ? "#000 calc(100% - " + fade + "),transparent" : "#000"
  return (
    <div
      data-slot="scroll-shadow"
      tabIndex={0}
      className={cn(
        "min-w-0 overflow-auto focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      style={{
        maskImage:
          "linear-gradient(to " +
          (horizontal ? "right" : "bottom") +
          "," +
          from +
          "," +
          to +
          ")",
        ...style,
      }}
      {...props}
    >
      <div
        ref={content}
        className={horizontal ? "flex w-max min-w-full" : "flow-root"}
      >
        {children}
      </div>
    </div>
  )
}
