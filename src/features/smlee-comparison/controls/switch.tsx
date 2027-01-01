"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import styles from "./controls.module.css"
import {
  inside,
  switchOffset,
  switchPosition,
  switchResult,
  switchTravel,
  useGesture,
  useKeyPressure,
  type Direction,
} from "./gesture"
import { useLens } from "./lens"
import { cn } from "./utils"

const labelTapTolerance = 8

function Switch({
  className,
  sample = false,
  direction,
  disabled = false,
  onClick,
  onBlur,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  sample?: boolean
  direction?: Direction
}) {
  const gesture = useGesture<HTMLButtonElement>(disabled, direction)
  const keyboard = useKeyPressure("switch", disabled, direction)
  const control = React.useRef<HTMLButtonElement>(null)
  const [offset, setOffset] = React.useState<number>()
  const [pressed, setPressed] = React.useState(false)
  const { lens, cancel: cancelLens } = useLens(
    sample && direction === "1" && !disabled,
    pressed || keyboard.pressed
  )
  const start = React.useRef({ axis: 1, offset: 0, travel: 0 })
  React.useEffect(() => {
    const button = control.current
    if (!button || disabled) return
    const labels = Array.from(button.labels ?? [])
    const lifecycle = new AbortController()
    let active: AbortController | undefined
    function stop(committed = false) {
      if (!active) return
      if (!committed) cancelLens()
      active.abort()
      active = undefined
      setPressed(false)
    }
    function begin(event: PointerEvent) {
      if (active || event.button !== 0 || !event.isPrimary) return
      const label = event.currentTarget as HTMLLabelElement
      const origin = { x: event.clientX, y: event.clientY }
      const id = event.pointerId
      active = new AbortController()
      const signal = active.signal
      label.setPointerCapture(id)
      setPressed(true)
      function within(e: PointerEvent) {
        const distance = Math.hypot(e.clientX - origin.x, e.clientY - origin.y)
        return (
          (e.pointerType !== "touch" || distance <= labelTapTolerance) &&
          inside(label.getBoundingClientRect(), e.clientX, e.clientY)
        )
      }
      label.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerId !== id) return
          if (e.pointerType === "touch" && !within(e)) stop()
          else setPressed(within(e))
        },
        { signal }
      )
      label.addEventListener(
        "pointerup",
        (e) => {
          if (e.pointerId !== id) return
          const accepted = within(e)
          stop(accepted)
          if (accepted) {
            button?.focus({ preventScroll: true })
            button?.click()
          }
        },
        { signal }
      )
      function interrupt(e: PointerEvent) {
        if (e.pointerId === id) stop()
      }
      label.addEventListener("pointercancel", interrupt, { signal })
      label.addEventListener("lostpointercapture", interrupt, { signal })
      label.ownerDocument.addEventListener(
        "keydown",
        (e) => {
          if (e.key === "Escape") stop()
        },
        { signal, capture: true }
      )
      label.ownerDocument.defaultView?.addEventListener("blur", () => stop(), {
        signal,
      })
    }
    for (const label of labels) {
      label.addEventListener("pointerdown", begin, { signal: lifecycle.signal })
      // A label can send a second native click to its associated control.
      label.addEventListener(
        "click",
        (event) => {
          if (event.detail > 0) event.preventDefault()
        },
        { signal: lifecycle.signal }
      )
    }
    return () => {
      lifecycle.abort()
      stop()
    }
  }, [disabled, props.id, direction, cancelLens])

  function clear() {
    setOffset(undefined)
    setPressed(false)
  }
  function position(event: React.PointerEvent<HTMLButtonElement>, x: number) {
    return switchPosition(
      start.current.offset,
      (event.clientX - x) * start.current.axis,
      start.current.travel
    )
  }
  return (
    <SwitchPrimitive.Root
      ref={control}
      className={cn(styles.switch, className)}
      {...props}
      disabled={disabled}
      data-slot="switch"
      data-sample={sample || undefined}
      data-pressed={pressed || keyboard.pressed || undefined}
      data-dragging={offset !== undefined || undefined}
      onPointerDown={(event) => {
        if (
          !gesture.start(event, () => {
            clear()
            cancelLens()
          })
        )
          return
        keyboard.clear()
        const root = event.currentTarget
        const thumb = root.querySelector<HTMLElement>(
          '[data-slot="switch-thumb"]'
        )
        if (!thumb) return
        const style = getComputedStyle(root)
        const rtl = style.direction === "rtl"
        const bounds = root.getBoundingClientRect(),
          knob = thumb.getBoundingClientRect(),
          padding = parseFloat(style.paddingInlineStart)
        start.current = {
          axis: rtl ? -1 : 1,
          offset: switchOffset(bounds, knob, padding, rtl),
          travel: switchTravel(bounds, knob, padding),
        }
        setPressed(true)
      }}
      onPointerMove={(event) => {
        const session = gesture.move(event)
        if (!session) return
        if (sample && session.dragging)
          setOffset(start.current.axis * position(event, session.x))
        else
          setPressed(
            inside(
              event.currentTarget.getBoundingClientRect(),
              event.clientX,
              event.clientY
            )
          )
      }}
      onPointerUp={(event) => {
        const session = gesture.finish(event)
        if (!session) return
        clear()
        const root = event.currentTarget
        if (sample && session.dragging) {
          const checked = root.getAttribute("aria-checked") === "true"
          if (
            switchResult(
              checked,
              position(event, session.x),
              start.current.travel
            ) !== checked
          )
            root.click()
          gesture.suppressNextClick(event.pointerId)
        } else if (
          !inside(root.getBoundingClientRect(), event.clientX, event.clientY)
        ) {
          cancelLens()
          gesture.suppressNextClick(event.pointerId)
        }
      }}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
      onBlur={(event) => {
        cancelLens()
        gesture.cancel()
        keyboard.clear()
        onBlur?.(event)
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") cancelLens()
        props.onKeyDown?.(event)
        keyboard.onKeyDown(event)
      }}
      onKeyUp={(event) => {
        keyboard.onKeyUp(event)
        props.onKeyUp?.(event)
      }}
      onClick={(event) => {
        gesture.blockClick(event)
        if (!event.defaultPrevented) onClick?.(event)
      }}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={styles.switchThumb}
        style={
          offset === undefined
            ? undefined
            : { transform: "translateX(" + offset + "px)" }
        }
      >
        <span className={styles.knob} aria-hidden="true">
          {lens}
        </span>
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}
export { Switch }
