// Adapted from src/components/ui/button-group.tsx
"use client"

import { useRef, useState } from "react"

import { cn } from "@/lib/utils"
import { ActionButton as ControlButton } from "@/features/smlee/components/button"

import type { BottomTabProps } from "./props"

import "./style.css"

function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(className)}
      {...props}
    />
  )
}

export { ButtonGroup }

export function BottomTab({
  items,
  active,
  onNavigate,
  label,
}: BottomTabProps) {
  const [preview, setPreview] = useState<string>(),
    drag = useRef<{ x: number; id: number } | null>(null),
    ignore = useRef(false)
  function target(x: number, el: HTMLElement) {
    const box = el.getBoundingClientRect()
    return items[Math.floor(((x - box.left) / box.width) * items.length)]?.id
  }
  return (
    <nav aria-label={label}>
      <ButtonGroup
        className="smlee-bottom-tab"
        onPointerDown={(e) => {
          if (e.button !== 0) return
          ignore.current = false
          drag.current = { x: e.clientX, id: e.pointerId }
        }}
        onPointerMove={(e) => {
          if (
            drag.current?.id !== e.pointerId ||
            Math.abs(e.clientX - drag.current.x) < 6
          )
            return
          e.currentTarget.setPointerCapture(e.pointerId)
          setPreview(target(e.clientX, e.currentTarget))
        }}
        onPointerUp={(e) => {
          if (drag.current && Math.abs(e.clientX - drag.current.x) >= 6) {
            const next = target(e.clientX, e.currentTarget)
            ignore.current = true
            if (next && next !== active) onNavigate(next)
          }
          drag.current = null
          setPreview(undefined)
        }}
        onPointerCancel={() => {
          drag.current = null
          setPreview(undefined)
        }}
        onKeyDown={(e) => {
          ignore.current = false
          if (e.key === "Escape") {
            drag.current = null
            ignore.current = true
            setPreview(undefined)
          }
        }}
      >
        {items.map((item) => (
          <ControlButton
            variant="plain"
            type="button"
            key={item.id}
            aria-current={active === item.id ? "page" : undefined}
            data-preview={(preview ?? active) === item.id}
            onClick={() => {
              if (!ignore.current && item.id !== active) onNavigate(item.id)
              ignore.current = false
            }}
          >
            <span>
              {item.icon}
              {!!item.count && <small>{item.count}</small>}
            </span>
            {item.label}
          </ControlButton>
        ))}
      </ButtonGroup>
    </nav>
  )
}
