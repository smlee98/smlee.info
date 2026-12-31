// Adapted from src/components/ui/slider.tsx
"use client"

import type { ComponentProps } from "react"
import { useRef } from "react"
import { Slider as Primitive } from "radix-ui"

import type { SliderProps } from "./props"

import "./style.css"

export function SliderControl({
  className,
  value,
  defaultValue,
  min = 0,
  max = 100,
  labels,
  formatValueText,
  ticks,
  ...props
}: ComponentProps<typeof Primitive.Root> & {
  ticks?: number
  labels?: readonly string[]
  formatValueText?: (value: number, index: number) => string
}) {
  const count = value?.length ?? defaultValue?.length ?? 1
  return (
    <Primitive.Root
      data-slot="slider"
      min={min}
      max={max}
      value={value}
      defaultValue={defaultValue ?? [min]}
      data-disabled={props.disabled ? "" : undefined}
      className={className}
      {...props}
    >
      <Primitive.Track data-slot="slider-track" className="smlee-slider-track">
        <Primitive.Range
          data-slot="slider-range"
          className="smlee-slider-fill"
        />
        {ticks &&
          Number.isInteger(ticks) &&
          ticks > 1 &&
          ticks <= 12 &&
          Array.from({ length: ticks + 1 }, (_, i) => (
            <i
              key={i}
              aria-hidden
              data-filled={
                i / ticks <= ((value?.[0] ?? min) - min) / (max - min)
              }
              style={{ left: (i / ticks) * 100 + "%" }}
            />
          ))}
      </Primitive.Track>
      {Array.from({ length: count }, (_, i) => (
        <Primitive.Thumb
          key={i}
          aria-label={labels?.[i]}
          aria-valuetext={
            value && formatValueText ? formatValueText(value[i], i) : undefined
          }
          data-slot="slider-thumb"
          className="smlee-slider-thumb"
        />
      ))}
    </Primitive.Root>
  )
}

export function Slider({
  value,
  min,
  max,
  step,
  onChange,
  onCommit,
  format,
  label,
}: SliderProps) {
  const start = useRef<number | null>(null)
  const cancelled = useRef(false)
  const ticks = step > 0 ? (max - min) / step : 0
  const text = format ? format(value) : String(value)
  function cancel() {
    if (start.current !== null) onChange(start.current)
    start.current = null
    cancelled.current = true
  }
  return (
    <div className="smlee-slider">
      <div>
        <span>{label}</span>
        <output>{text}</output>
      </div>
      <SliderControl
        className="smlee-slider-rail"
        min={min}
        max={max}
        step={step}
        value={[value]}
        ticks={ticks}
        labels={[label]}
        formatValueText={format}
        onPointerDownCapture={() => {
          start.current = value
          cancelled.current = false
        }}
        onPointerCancel={cancel}
        onPointerUp={() => {
          start.current = null
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape" && start.current !== null) {
            event.preventDefault()
            cancel()
          } else if (event.key !== "Escape") cancelled.current = false
        }}
        onValueChange={([next]) => {
          if (!cancelled.current) onChange(next)
        }}
        onValueCommit={([next]) => {
          if (!cancelled.current) onCommit?.(next)
        }}
      />
      <div className="smlee-slider-ends">
        <span>{format?.(min) ?? min}</span>
        <span>{format?.(max) ?? max}</span>
      </div>
    </div>
  )
}
