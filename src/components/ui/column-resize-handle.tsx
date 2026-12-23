"use client"

import { useRef } from "react"

type ColumnResizeProps = {
  label: string
  value: number
  onValueChange: (size: number) => void
  min?: number
  max?: number
}

export function ColumnResizeHandle({
  label,
  value,
  onValueChange,
  min = 84,
  max = 600,
}: ColumnResizeProps) {
  const drag = useRef<{
    x: number
    start: number
    direction: number
    pointer: number
  } | null>(null)
  function update(width: number) {
    onValueChange(Math.min(max, Math.max(min, Math.round(width))))
  }
  function sign(el: HTMLElement) {
    return getComputedStyle(el).direction === "rtl" ? -1 : 1
  }

  return (
    <span
      role="separator"
      data-slot="column-resize-handle"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuenow={value}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuetext={value + "px"}
      className="absolute inset-y-0 end-0 flex w-4 cursor-col-resize touch-none items-center justify-center outline-none select-none after:h-4 after:w-px after:rounded-full after:bg-foreground/20 after:transition-colors hover:after:bg-foreground focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset active:after:w-0.5 active:after:bg-[var(--ui-action,var(--primary))]"
      onKeyDown={(e) => {
        const step = (e.shiftKey ? 24 : 8) * sign(e.currentTarget)
        if (e.key === "ArrowRight") update(value + step)
        else if (e.key === "ArrowLeft") update(value - step)
        else if (e.key === "Home") update(min)
        else if (e.key === "End") update(max)
        else return
        e.preventDefault()
      }}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return
        drag.current = {
          x: e.clientX,
          start: e.currentTarget.parentElement!.offsetWidth,
          direction: sign(e.currentTarget),
          pointer: e.pointerId,
        }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const current = drag.current
        if (current?.pointer === e.pointerId)
          update(current.start + (e.clientX - current.x) * current.direction)
      }}
      onPointerCancel={(e) => {
        if (drag.current?.pointer === e.pointerId) update(drag.current.start)
      }}
      onLostPointerCapture={() => {
        drag.current = null
      }}
    />
  )
}
