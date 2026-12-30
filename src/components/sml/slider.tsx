"use client"

import {
  Children,
  cloneElement,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type PointerEvent,
  type ReactElement,
} from "react"
import { Slider as Primitive } from "radix-ui"

import { cn } from "@/lib/utils"

type Grip = {
  id: number
  index: number
  initial: number[]
  start: number
  length: number
  direction: number
  root: HTMLElement
  track: boolean
}

export function Slider({
  className,
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  labels,
  formatValueText,
  onValueChange,
  onValueCommit,
  ...props
}: ComponentProps<typeof Primitive.Root> & {
  labels?: readonly string[]
  formatValueText?: (value: number, index: number) => string
}) {
  const [local, setLocal] = useState(defaultValue ?? [min])
  const values = value ?? local
  const grip = useRef<Grip | null>(null)
  const pendingCommit = useRef<number[] | null>(null)
  const [active, setActive] = useState<number | null>(null)
  const vertical = props.orientation === "vertical"
  const gap = step * minStepsBetweenThumbs

  useLayoutEffect(() => {
    const initial = pendingCommit.current
    pendingCommit.current = null
    // Read the accepted value after the parent handles the last pointer sample.
    if (initial && initial.some((v, i) => v !== values[i]))
      onValueCommit?.(values)
  })

  function change(next: number[]) {
    if (value === undefined) setLocal(next)
    onValueChange?.(next)
  }

  function release() {
    const current = grip.current
    grip.current = null
    setActive(null)
    if (current?.root.hasPointerCapture(current.id))
      current.root.releasePointerCapture(current.id)
    return current
  }

  function cancel() {
    const current = release()
    if (current && current.initial.some((n, i) => n !== values[i]))
      change(current.initial)
  }

  const cancelInteraction = useEffectEvent(cancel)
  useEffect(() => {
    if (active === null) return
    if (props.disabled) {
      const frame = requestAnimationFrame(() => cancelInteraction())
      return () => cancelAnimationFrame(frame)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancelInteraction()
    }
    const blur = () => cancelInteraction()
    window.addEventListener("keydown", escape)
    window.addEventListener("blur", blur)
    return () => {
      window.removeEventListener("keydown", escape)
      window.removeEventListener("blur", blur)
    }
  }, [active, props.disabled])

  function move(event: PointerEvent<HTMLSpanElement>) {
    const held = grip.current
    if (!held || held.id !== event.pointerId || props.disabled) return
    const delta =
      ((vertical ? event.clientY : event.clientX) - held.start) * held.direction
    if (held.index < 0) {
      if (Math.abs(delta) < 2) return
      held.index = delta < 0 ? 0 : 1
      setActive(held.index)
      held.root
        .querySelectorAll<HTMLElement>('[role="slider"]')
        [held.index]?.focus({ preventScroll: true })
    }
    const i = held.index
    const raw =
      (held.track ? min : held.initial[i]) + (delta / held.length) * (max - min)
    const snapped = min + Math.round((raw - min) / step) * step
    const low = i ? values[i - 1] + gap : min
    const high = i < values.length - 1 ? values[i + 1] - gap : max
    const next = Number(Math.min(high, Math.max(low, snapped)).toFixed(10))
    if (values[i] !== next)
      change(values.map((n, index) => (index === i ? next : n)))
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    props.onPointerDown?.(event)
    if (event.defaultPrevented) return
    // Radix keeps keyboard, form and ARIA semantics. This handler owns pointer capture.
    event.preventDefault()
    if (
      props.disabled ||
      !event.isPrimary ||
      event.button !== 0 ||
      grip.current ||
      !values.length
    )
      return
    const root = event.currentTarget
    const thumbs = Array.from(
      root.querySelectorAll<HTMLElement>('[role="slider"]')
    )
    const box = root.getBoundingClientRect()
    const position = vertical ? event.clientY : event.clientX
    const direction =
      (vertical || getComputedStyle(root).direction === "rtl" ? -1 : 1) *
      (props.inverted ? -1 : 1)
    const radius =
      (vertical ? thumbs[0].offsetHeight : thumbs[0].offsetWidth) / 2
    const length = Math.max(1, (vertical ? box.height : box.width) - 2 * radius)
    const distances = thumbs.map((thumb) => {
      const rect = thumb.getBoundingClientRect()
      return Math.abs(
        position -
          (vertical ? rect.top + rect.height / 2 : rect.left + rect.width / 2)
      )
    })
    const nearest = distances.indexOf(Math.min(...distances))
    const track = distances[nearest] > radius + 4
    const overlap =
      thumbs.length === 2 && distances.every((d) => d <= radius + 4)
    const start = track
      ? (vertical ? box.top : box.left) + radius + (direction < 0 ? length : 0)
      : position
    root.setPointerCapture(event.pointerId)
    root.style.setProperty("--sml-travel", length + "px")
    grip.current = {
      id: event.pointerId,
      index: overlap ? -1 : nearest,
      start,
      direction,
      length,
      initial: values,
      root,
      track,
    }
    setActive(nearest)
    thumbs[nearest].focus({ preventScroll: true })
    if (track) move(event)
  }

  const gapRatio =
    values.length === 2 && max > min
      ? Math.abs(values[1] - values[0]) / (max - min)
      : 1
  const close = !vertical && gapRatio < 0.3
  const controls = (
    <>
      <Primitive.Track
        data-slot="slider-track"
        className="relative grow rounded-full bg-foreground/10 dark:bg-foreground/15"
      >
        <Primitive.Range
          data-slot="slider-range"
          className="absolute rounded-full bg-[var(--ui-mark,var(--ui-action,var(--primary)))]"
        />
      </Primitive.Track>
      {values.map((v, i) => (
        <Primitive.Thumb
          key={i}
          aria-label={labels?.[i]}
          aria-valuetext={formatValueText?.(v, i)}
          data-slot="slider-thumb"
          data-held={active === i || undefined}
          className="relative block cursor-grab rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-disabled:cursor-not-allowed"
        >
          <span
            aria-hidden
            data-sml-grip=""
            style={
              {
                "--sml-fill-length":
                  Math.abs(
                    v -
                      (values.length === 1
                        ? min
                        : values[i === 0 ? values.length - 1 : 0])
                  ) / Math.max(max - min, Number.EPSILON),
              } as React.CSSProperties
            }
            data-reverse={
              (values.length > 1 && i === 0) !== !!props.inverted || undefined
            }
          />
          {active === i && formatValueText && (
            <span
              aria-hidden
              style={
                close
                  ? {
                      left:
                        "calc(50% + " +
                        ((i === 0 ? 1 : -1) *
                          (props.inverted ? -1 : 1) *
                          gapRatio) /
                          2 +
                        " * var(--sml-travel))",
                    }
                  : undefined
              }
              className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-lg bg-foreground px-2 py-1 text-[13px]/[18px] whitespace-nowrap text-background tabular-nums"
            >
              {close
                ? values.map((n, index) => (
                    <span
                      key={index}
                      className={
                        index === i
                          ? "font-bold underline underline-offset-2"
                          : "opacity-80"
                      }
                    >
                      {index === 1 && " – "}
                      {formatValueText(n, index)}
                    </span>
                  ))
                : formatValueText(v, i)}
            </span>
          )}
        </Primitive.Thumb>
      ))}
    </>
  )
  return (
    <Primitive.Root
      {...props}
      data-slot="slider"
      data-sml-slider=""
      min={min}
      max={max}
      step={step}
      minStepsBetweenThumbs={minStepsBetweenThumbs}
      value={values}
      onValueChange={change}
      onValueCommit={onValueCommit}
      onPointerDown={press}
      onPointerMove={(event) => {
        props.onPointerMove?.(event)
        if (grip.current?.id !== event.pointerId) return
        if (!event.defaultPrevented) move(event)
        event.preventDefault()
      }}
      onPointerUp={(event) => {
        props.onPointerUp?.(event)
        if (grip.current?.id !== event.pointerId) return
        event.preventDefault()
        if (props.disabled) return cancel()
        move(event)
        pendingCommit.current = grip.current.initial
        release()
      }}
      onPointerCancel={(event) => {
        props.onPointerCancel?.(event)
        if (grip.current?.id === event.pointerId) cancel()
      }}
      onLostPointerCapture={(event) => {
        props.onLostPointerCapture?.(event)
        if (grip.current?.id === event.pointerId) cancel()
      }}
      className={cn(
        "relative flex min-h-11 w-full touch-none items-center select-none data-[orientation=vertical]:h-32 data-[orientation=vertical]:w-11 data-[orientation=vertical]:flex-col data-[orientation=vertical]:justify-center data-disabled:opacity-50",
        className
      )}
    >
      {props.asChild
        ? cloneElement(
            Children.only(props.children) as ReactElement,
            undefined,
            controls
          )
        : controls}
    </Primitive.Root>
  )
}
