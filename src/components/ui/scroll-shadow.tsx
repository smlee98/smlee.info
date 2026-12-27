"use client"

import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/** Attach content to the single intrinsic-size child of the scroll viewport. */
export function useScrollMask<T extends HTMLElement>(
  orientation: "horizontal" | "vertical",
  size: number
) {
  const content = useRef<T>(null)
  const [edges, setEdges] = useState({ start: 0, end: 0 })
  const extent = Number.isFinite(size) ? Math.max(0, size) : 36
  const horizontal = orientation === "horizontal"
  useEffect(() => {
    const inner = content.current
    const root = inner?.parentElement
    if (!inner || !root) return
    const measure = () => {
      const offset = horizontal ? Math.abs(root.scrollLeft) : root.scrollTop
      const max = horizontal
        ? root.scrollWidth - root.clientWidth
        : root.scrollHeight - root.clientHeight
      const rtl = horizontal && getComputedStyle(root).direction === "rtl"
      const depth = (distance: number) =>
        max > 0 ? Math.max(0, Math.min(extent, distance)) : 0
      const start = depth(rtl ? max - offset : offset)
      const end = depth(rtl ? offset : max - offset)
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
  }, [horizontal, extent])
  const fade = (depth: number) => "min(45%, " + depth + "px)"
  const ink = (depth: number) => "rgb(0 0 0 / " + (1 - depth / extent) + ")"
  const from =
    edges.start && extent
      ? ink(edges.start) + ",#000 " + fade(edges.start)
      : "#000"
  const to =
    edges.end && extent
      ? "#000 calc(100% - " + fade(edges.end) + ")," + ink(edges.end)
      : "#000"
  const maskImage =
    !extent || (!edges.start && !edges.end)
      ? "none"
      : "linear-gradient(to " +
        (horizontal ? "right" : "bottom") +
        "," +
        from +
        "," +
        to +
        ")"
  return { content, maskImage }
}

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
  const { content, maskImage } = useScrollMask<HTMLDivElement>(
    orientation,
    size
  )
  return (
    <div
      data-slot="scroll-shadow"
      tabIndex={0}
      className={cn(
        "min-w-0 overflow-auto focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      style={{ maskImage, ...style }}
      {...props}
    >
      <div
        ref={content}
        className={
          orientation === "horizontal" ? "flex w-max min-w-full" : "flow-root"
        }
      >
        {children}
      </div>
    </div>
  )
}
