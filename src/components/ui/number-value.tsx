"use client"

import { useState } from "react"
import { Minus, TrendingDown, TrendingUp } from "lucide-react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

export function NumberValue({
  value,
  locale = "ko-KR",
  options,
  className,
  ...props
}: React.ComponentProps<"span"> & {
  value: number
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
      className={cn("inline-block tabular-nums", className)}
      {...props}
    >
      <span className="sr-only select-none">
        {parts.map((part) => part.value).join("")}
      </span>
      <span aria-hidden="true">
        {parts.flatMap(({ type, value: text }, index) => {
          if (type !== "integer" && type !== "fraction")
            return <span key={type + index}>{text}</span>
          return Array.from(text, (digit, offset) => {
            const place = type === "integer" ? --integer : -offset - 1
            const old =
              place >= 0 ? prevInteger[place] : prevFraction[-place - 1]
            const changing = old !== digit && !Object.is(value, change.previous)
            return (
              <span
                key={place + ":" + digit}
                data-slot="number-digit"
                data-changing={changing}
                className="relative inline-block overflow-hidden align-bottom"
              >
                {changing && old && (
                  <span
                    data-slot="lab-digit-leaving"
                    data-digit={old}
                    className="invisible absolute inset-0 motion-safe:visible"
                  />
                )}
                <span className="block">{digit}</span>
              </span>
            )
          })
        })}
      </span>
    </span>
  )
}
export function TrendChip({
  value,
  inverted = false,
  locale = "ko-KR",
  ...props
}: Omit<React.ComponentProps<typeof Badge>, "children"> & {
  value: number
  inverted?: boolean
  locale?: string
}) {
  const formatter = new Intl.NumberFormat(locale, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 2,
  })
  const label = formatter.format(value)
  const unchanged = label === formatter.format(0)
  const Icon = value > 0 ? TrendingUp : TrendingDown
  return (
    <Badge
      variant={
        unchanged ? "secondary" : value > 0 !== inverted ? "success" : "danger"
      }
      {...props}
    >
      {unchanged ? <Minus aria-hidden /> : <Icon aria-hidden />}
      {label}
    </Badge>
  )
}
