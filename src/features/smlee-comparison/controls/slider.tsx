"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "radix-ui"

import styles from "./controls.module.css"
import {
  sliderValue,
  useGesture,
  useKeyPressure,
  type Direction,
} from "./gesture"
import { useLens } from "./lens"
import { cn } from "./utils"

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  sample = false,
  direction,
  name,
  onValueChange,
  onValueCommit,
  "aria-label": label,
  "aria-labelledby": labelledBy,
  "aria-valuetext": valueText,
  ...props
}: React.ComponentProps<typeof SliderPrimitive.Root> & {
  sample?: boolean
  direction?: Direction
}) {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue ?? [min])
  const values = value ?? uncontrolled
  const single = values.length === 1 && props.orientation !== "vertical"
  const gesture = useGesture<HTMLSpanElement>(disabled, direction)
  const keyboard = useKeyPressure("slider", disabled, direction)
  const [pressed, setPressed] = React.useState(false)
  const { lens, cancel: cancelLens } = useLens(
    sample && direction === "1" && !disabled,
    pressed || keyboard.pressed
  )
  const drag = React.useRef({ start: 0, current: 0, offset: 0, thumbWidth: 0 })
  function change(next: number[]) {
    if (value === undefined) setUncontrolled(next)
    onValueChange?.(next)
  }
  function cancel() {
    cancelLens()
    setPressed(false)
    const { current, start } = drag.current
    if (current !== start) change([start])
  }
  function move(event: React.PointerEvent<HTMLSpanElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const position = event.clientX - drag.current.offset
    const rtl = props.dir === "rtl"
    const x =
      rtl !== Boolean(props.inverted)
        ? left + width - (position - left)
        : position
    const next = sliderValue(
      x,
      left,
      width,
      min,
      max,
      step,
      drag.current.thumbWidth
    )
    if (next === drag.current.current) return
    drag.current.current = next
    change([next])
  }
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      data-sample={sample || undefined}
      data-pointer-drag={pressed || undefined}
      data-inverted={props.inverted || undefined}
      data-pressed={pressed || keyboard.pressed || undefined}
      className={cn(styles.slider, className)}
      {...props}
      name={disabled ? undefined : name}
      value={values}
      defaultValue={defaultValue}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={change}
      onValueCommit={onValueCommit}
      onPointerDown={(event) => {
        if (!single) return
        event.preventDefault()
        if (!gesture.start(event, cancel)) return
        keyboard.clear()
        const thumb =
          event.currentTarget.querySelector<HTMLElement>('[role="slider"]')
        const rect = thumb?.getBoundingClientRect()
        const grabbed = thumb?.contains(event.target as Node)
        drag.current = {
          thumbWidth: rect?.width ?? 0,
          start: values[0],
          current: values[0],
          offset:
            grabbed && rect ? event.clientX - rect.left - rect.width / 2 : 0,
        }
        thumb?.focus({ preventScroll: true })
        setPressed(true)
        if (!grabbed) move(event)
      }}
      onPointerMove={(event) => {
        if (!single) return
        event.preventDefault()
        if (gesture.move(event)) move(event)
      }}
      onPointerUp={(event) => {
        if (!single) return
        event.preventDefault()
        if (!gesture.finish(event)) return
        move(event)
        setPressed(false)
        const { current, start } = drag.current
        if (current !== start) onValueCommit?.([current])
      }}
      onPointerCancel={gesture.interrupt}
      onLostPointerCapture={gesture.interrupt}
      onBlur={(event) => {
        cancelLens()
        gesture.cancel()
        keyboard.clear()
        props.onBlur?.(event)
      }}
      onKeyDown={(event) => {
        if (pressed) {
          gesture.cancel()
          event.preventDefault()
        }
        if (event.key === "Escape") cancelLens()
        props.onKeyDown?.(event)
        keyboard.onKeyDown(event)
      }}
      onKeyUp={(event) => {
        keyboard.onKeyUp(event)
        props.onKeyUp?.(event)
      }}
    >
      <SliderPrimitive.Track data-slot="slider-track" className={styles.track}>
        <SliderPrimitive.Range
          data-slot="slider-range"
          className={styles.range}
        />
      </SliderPrimitive.Track>
      {values.map((current, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          className={styles.sliderThumb}
          aria-label={label}
          aria-labelledby={labelledBy}
          aria-valuetext={valueText ?? (sample ? current + "%" : undefined)}
          aria-disabled={disabled || undefined}
        >
          {sample && (
            <span className={styles.grip} aria-hidden="true">
              {lens}
            </span>
          )}
        </SliderPrimitive.Thumb>
      ))}
    </SliderPrimitive.Root>
  )
}
export { Slider }
