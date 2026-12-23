"use client"

import { useEffect, useId, useRef, type ComponentProps } from "react"
import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function NumberField({
  label,
  className,
  id,
  step = 1,
  min,
  max,
  disabled,
  readOnly,
  ref,
  repeat = false,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  label: string
  repeat?: boolean
}) {
  const generated = useId()
  const inputId = id ?? generated
  const control = useRef<HTMLInputElement | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const repeated = useRef(false)
  function cancel() {
    clearTimeout(timer.current)
    timer.current = undefined
  }
  useEffect(() => {
    const stop = () => clearTimeout(timer.current)
    window.addEventListener("blur", stop)
    return () => {
      stop()
      window.removeEventListener("blur", stop)
    }
  }, [])
  const controlRef = (node: HTMLInputElement | null) => {
    control.current = node
    if (typeof ref === "function") return ref(node)
    if (ref) ref.current = node
  }
  function adjust(direction: "up" | "down") {
    const input = control.current
    if (!input || input.disabled || input.readOnly || input.step === "any")
      return
    // Restore the previous native value before calling the prototype setter
    // so React observes the synthetic input as a change.
    const previous = input.value
    if (direction === "up") input.stepUp()
    else input.stepDown()
    const next = input.value
    input.value = previous
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value"
    )?.set?.call(input, next)
    if (next !== previous)
      input.dispatchEvent(new Event("input", { bubbles: true }))
  }
  const interactions = {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      const direction =
        event.currentTarget.dataset.direction === "up" ? "up" : "down"
      repeated.current = false
      if (!repeat || event.button !== 0 || !event.isPrimary) return
      cancel()
      const hold = () => {
        repeated.current = true
        adjust(direction)
        timer.current = setTimeout(hold, 85)
      }
      timer.current = setTimeout(hold, 360)
    },
    onPointerLeave: cancel,
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
      if (event.detail === 0 || !repeated.current)
        adjust(event.currentTarget.dataset.direction === "up" ? "up" : "down")
      repeated.current = false
    },
  }
  return (
    <div className={cn("grid gap-1.5", className)}>
      <label className="text-sm font-medium" htmlFor={inputId}>
        {label}
      </label>
      <div
        data-slot="number-field-controls"
        className="flex items-center gap-1"
      >
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="shrink-0 rounded-xl"
          aria-label={label + " 줄이기"}
          disabled={disabled || readOnly || step === "any"}
          data-direction="down"
          {...interactions}
        >
          <Minus />
        </Button>
        <Input
          {...props}
          ref={controlRef}
          id={inputId}
          type="number"
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          readOnly={readOnly}
          className="min-w-0 [appearance:textfield] text-center tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="shrink-0 rounded-xl"
          aria-label={label + " 늘리기"}
          disabled={disabled || readOnly || step === "any"}
          data-direction="up"
          {...interactions}
        >
          <Plus />
        </Button>
      </div>
    </div>
  )
}
