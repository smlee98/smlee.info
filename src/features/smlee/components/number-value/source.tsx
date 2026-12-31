// Adapted from src/components/ui/number-value.tsx
"use client"

import { useState } from "react"

import { cn } from "@/lib/utils"

import type { NumberDisplayProps } from "./props"

import "./style.css"

export function NumberValue({
  value,
  locale = "ko-KR",
  options,
  animated,
  unit,
  className,
  ...props
}: React.ComponentProps<"span"> & {
  value: number
  animated?: boolean
  unit: string
  locale?: string
  options?: Intl.NumberFormatOptions
}) {
  const [change, setChange] = useState({ current: value, previous: value })
  if (!Object.is(value, change.current))
    setChange({ current: value, previous: change.current })
  const formatter = new Intl.NumberFormat(locale, options)
  const parts = formatter.formatToParts(value)
  const before = formatter.formatToParts(change.previous)
  const digits = (
    items: Intl.NumberFormatPart[],
    type: "integer" | "fraction"
  ) =>
    Array.from(
      items
        .filter((part) => part.type === type)
        .map((part) => part.value)
        .join("")
    )
  const prevInteger = digits(before, "integer").reverse()
  const prevFraction = digits(before, "fraction")
  // Key integer places from the decimal point so 99,000 → 100,000 keeps the final three digits still.
  const places = parts
    .filter((part) => part.type === "integer")
    .flatMap((part) => Array.from(part.value))
  let integer = places.length
  return (
    <span
      data-direction={value >= change.previous ? "up" : "down"}
      data-slot="number-value"
      className={cn(className)}
      {...props}
    >
      {!animated ? (
        formatter.format(value) + unit
      ) : (
        <span aria-hidden="true">
          {parts.flatMap(({ type, value: text }, index) => {
            if (type !== "integer" && type !== "fraction")
              return <span key={type + index}>{text}</span>
            return Array.from(text, (digit, offset) => {
              const place = type === "integer" ? --integer : -offset - 1
              const old =
                place >= 0 ? prevInteger[place] : prevFraction[-place - 1]
              const changing =
                old !== digit && !Object.is(value, change.previous)
              return (
                <span
                  key={place + ":" + digit}
                  data-slot="number-digit"
                  data-changing={changing}
                >
                  {digit}
                </span>
              )
            })
          })}
          {unit}
        </span>
      )}
    </span>
  )
}

export function NumberDisplay({
  value,
  unit,
  digits = 0,
  currency,
  animated,
}: NumberDisplayProps) {
  const options: Intl.NumberFormatOptions = {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    ...(currency ? { style: "currency", currency } : {}),
  }
  if (!Number.isFinite(value))
    return (
      <span className="smlee-number-value" aria-label="값 없음" role="img">
        값 없음
      </span>
    )
  const text = new Intl.NumberFormat("ko-KR", options).format(value) + unit
  return (
    <NumberValue
      className="smlee-number-value"
      aria-label={text}
      role="img"
      value={value}
      unit={unit}
      animated={animated}
      options={options}
    />
  )
}
