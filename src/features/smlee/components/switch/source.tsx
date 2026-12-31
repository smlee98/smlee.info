// Adapted from src/components/ui/switch.tsx
"use client"

import type { ComponentProps } from "react"
import { useRef, useState } from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import type { SwitchProps } from "./props"

import "./style.css"

function SwitchControl({
  className,
  children,
  asChild,
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      {...props}

      asChild={asChild}
      data-slot="switch"

      className={className}
    >
      {children}
    </SwitchPrimitive.Root>
  )
}

const SwitchThumb = SwitchPrimitive.Thumb
export { SwitchControl, SwitchThumb }

export function Switch({
  label,
  checked,
  onChange,
  disabled,
  description,
}: SwitchProps) {
  const [pending, setPending] = useState(false),
    [error, setError] = useState(false),
    [position, setPosition] = useState<number | null>(null)
  const [intent, setIntent] = useState<boolean | null>(null)
  const visual = intent ?? checked
  const drag = useRef<number | null>(null),
    swallow = useRef(false)
  async function change(value: boolean) {
    if (disabled || pending || value === checked) return
    setIntent(value)
    setPending(true)
    setError(false)
    try {
      await onChange(value)
    } catch {
      setError(true)
    } finally {
      setPending(false)
      setIntent(null)
    }
  }
  return (
    <div className="smlee-switch">
      <SwitchControl
        type="button"
        checked={visual}

        data-dragging={position !== null}
        aria-busy={pending}
        aria-disabled={pending || disabled}
        disabled={disabled}
        onCheckedChange={(next) => {
          if (swallow.current) {
            swallow.current = false
            return
          }
          void change(next)
        }}
        onPointerDown={(e) => {
          swallow.current = false
          if (!pending && e.button === 0) {
            drag.current = e.clientX
            e.currentTarget.setPointerCapture(e.pointerId)
          }
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            const dx = e.clientX - drag.current
            if (Math.abs(dx) > 4 || position !== null)
              setPosition(Math.max(0, Math.min(20, (checked ? 20 : 0) + dx)))
          }
        }}
        onPointerUp={(e) => {
          if (drag.current === null) return
          const delta = e.clientX - drag.current
          drag.current = null
          setPosition(null)
          if (Math.abs(delta) > 4) {
            swallow.current = true
            void change(delta > 0)
          }
        }}
        onLostPointerCapture={() => {
          drag.current = null
          setPosition(null)
        }}
        onPointerCancel={() => {
          drag.current = null
          setPosition(null)
        }}
        onKeyDown={(e) => {
          swallow.current = false
          if (e.key === "Escape" && drag.current !== null) {
            drag.current = null
            setPosition(null)
            swallow.current = true
          }
        }}
      >
        <span>
          {label}
          {description && <small>{description}</small>}
        </span>
        <span className="smlee-switch-status">
          {pending ? "저장 중" : visual ? "켜짐" : "꺼짐"}
        </span>
        <span aria-hidden className="smlee-switch-track">
          <SwitchThumb
            style={
              position === null
                ? undefined
                : {
                    transform: "translateX(" + position + "px)",
                    transition: "none",
                  }
            }
          />
        </span>
      </SwitchControl>
      {error && <p role="alert">변경을 저장하지 못했어요. 다시 눌러 주세요.</p>}
    </div>
  )
}
