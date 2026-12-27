"use client"

import React, { useLayoutEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

let cachedCanvas: HTMLCanvasElement | null = null
let cachedCtx: CanvasRenderingContext2D | null = null

/**
 * Returns a singleton canvas 2D context for text measurement.
 * Creates the canvas on first call and reuses it for all subsequent calls.
 *
 * @throws {Error} If canvas 2D context creation fails.
 */
function getCanvas(): CanvasRenderingContext2D {
  if (!cachedCtx) {
    cachedCanvas = document.createElement("canvas")
    const ctx = cachedCanvas.getContext("2d")
    if (!ctx) {
      throw new Error("Failed to get 2d context from canvas")
    }
    cachedCtx = ctx
  }
  return cachedCtx
}

function measureText(text: string, font: string) {
  const ctx = getCanvas()
  ctx.font = font
  return ctx.measureText(text).width
}

function getComputedFont(el: HTMLElement) {
  const cs = window.getComputedStyle(el)
  return `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
}

/**
 * Truncates text in the middle, preserving the start and end portions.
 *
 * Uses binary search to find the optimal truncation point based on pixel width,
 * ensuring the result fits within the container. The truncated text will be in
 * the format: "start{ellipsis}end".
 *
 * @param text - The text to truncate.
 * @param end - Fixed number of characters to preserve at the end. Mutually exclusive with minEnd.
 * @param minEnd - Minimum characters at the end when splitting evenly. Mutually exclusive with end.
 * @param containerW - Available width in pixels.
 * @param font - CSS font string for accurate measurement.
 * @param ellipsis - The string to use as separator in the middle.
 * @returns The original text if it fits, otherwise truncated text with ellipsis in the middle.
 *
 * @example
 * // Fixed end: always preserve exactly 4 chars at the end
 * computeTruncated("very-long-filename.txt", 4, undefined, 100, "16px Arial", "...")
 * // Returns: "very-long-file...txt"
 *
 * @example
 * // MinEnd: split evenly, but ensure at least 4 chars at the end
 * computeTruncated("document.pdf", undefined, 4, 100, "16px Arial", "...")
 * // Returns: "doc....pdf" (prioritizes minEnd when width is small)
 *
 * @example
 * // No constraints: split evenly in the middle
 * computeTruncated("abcdefghijklmnop", undefined, undefined, 100, "16px Arial", "...")
 * // Returns: "abcd...mnop"
 */
function computeTruncated(
  text: string,
  end: number | undefined,
  minEnd: number | undefined,
  containerW: number,
  font: string,
  ellipsis: string
): string {
  if (measureText(text, font) <= containerW) return text
  // Cut at grapheme boundaries so a narrow column never splits a name or emoji.
  const units =
    typeof Intl.Segmenter === "function"
      ? Array.from(new Intl.Segmenter().segment(text), (item) => item.segment)
      : Array.from(text)
  const clampCount = (n: number) =>
    Number.isFinite(n) ? Math.max(0, Math.min(units.length, Math.floor(n))) : 0
  const fixed = end !== undefined
  const tail = clampCount(end ?? minEnd ?? 0)
  const prefix = (n: number) => units.slice(0, n).join("")
  const suffix = (n: number) => units.slice(units.length - n).join("")
  const fit = (limit: number, build: (n: number) => string) => {
    let lo = 0,
      hi = limit
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2)
      if (measureText(build(mid), font) <= containerW) lo = mid
      else hi = mid - 1
    }
    return build(lo)
  }

  // If the requested tail cannot fit, preserve the rightmost identifier first.
  if (measureText(ellipsis + suffix(tail), font) > containerW) {
    const marker = measureText(ellipsis, font) <= containerW ? ellipsis : ""
    return fit(tail, (n) => marker + suffix(n))
  }
  return fit(units.length, (count) => {
    const keep = fixed ? tail : Math.max(tail, Math.ceil(count / 2))
    return prefix(Math.max(0, count - keep)) + ellipsis + suffix(keep)
  })
}

type BaseProps = React.ComponentPropsWithoutRef<"span"> & {
  /** The text content to truncate. */
  children: string
  /** Custom ellipsis string to show in the middle. @default "..." */
  ellipsis?: string
}

export type MiddleTruncationProps = BaseProps &
  (
    | {
        /** Fixed number of characters to always preserve at the end. Cannot be used with minEnd. */
        end: number
        minEnd?: never
      }
    | {
        /** When splitting evenly, ensure at least this many characters at the end. Cannot be used with end. */
        minEnd: number
        end?: never
      }
    | {
        /** When neither end nor minEnd is provided, splits text evenly in the middle. */
        end?: never
        minEnd?: never
      }
  )

export function MiddleTruncation({
  className,
  children,
  end,
  minEnd,
  ellipsis = "...",
  ...props
}: MiddleTruncationProps) {
  const containerRef = useRef<HTMLSpanElement>(null)
  const [displayed, setDisplayed] = useState<string>(children)

  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el) return

    const recalculate = (width: number) => {
      const font = getComputedFont(el)
      setDisplayed(
        computeTruncated(children, end, minEnd, width, font, ellipsis)
      )
    }

    let frame: number | undefined
    const schedule = () => {
      if (frame !== undefined) cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => recalculate(el.clientWidth))
    }
    const ro = new ResizeObserver(schedule)
    recalculate(el.clientWidth)
    ro.observe(el)
    document.fonts?.addEventListener("loadingdone", schedule)
    return () => {
      ro.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
      document.fonts?.removeEventListener("loadingdone", schedule)
    }
  }, [children, end, minEnd, ellipsis])

  return (
    <span
      ref={containerRef}
      className={cn(
        "block min-w-0 overflow-hidden whitespace-nowrap",
        className
      )}
      title={children}
      {...props}
    >
      {displayed === children ? (
        children
      ) : (
        <>
          <span aria-hidden>{displayed}</span>
          <span className="sr-only">{children}</span>
        </>
      )}
    </span>
  )
}
