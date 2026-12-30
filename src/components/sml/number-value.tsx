"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

import { NumberValue } from "@/components/ui/number-value"
import { Button } from "@/components/sml/button"

export function Balance({
  initial = "currency",
  currency = "KRW",
  count,
  duration,
  step = initial === "roll" ? 100 : 1000,
  onCountChange,
  initialValue = initial === "roll" ? 2499 : 99000,
}: {
  initial?: "currency" | "roll"
  initialValue?: number
  count?: number
  step?: number
  duration?: number
  onCountChange?: (count: number) => void
  currency?: "KRW" | "USD" | "EUR"
} = {}) {
  const [local, setLocal] = useState(initialValue)
  const n = count ?? local
  const setN = (fn: (value: number) => number) => {
    if (onCountChange) onCountChange(Math.max(-999999, Math.min(999999, fn(n))))
    else setLocal(fn)
  }

  const name =
    initial === "roll" ? String(step) : currency === "KRW" ? "천 원" : "1,000"
  return (
    <div className="@container grid w-full max-w-80 gap-4 text-center">
      <span className="text-sm text-muted-foreground">
        {initial === "roll" ? "보유 포인트" : "결제 금액"}
      </span>
      <div className="flex items-baseline justify-center gap-1">
        <NumberValue
          className="text-[clamp(1.5rem,9cqw,2.625rem)] font-semibold tracking-tight [&_[data-changing=true]>*]:[animation-duration:var(--digit-duration,300ms)]"
          value={n}
          style={
            {
              "--digit-duration": duration ? duration + "s" : undefined,
            } as React.CSSProperties
          }
          options={{
            minimumFractionDigits:
              currency === "KRW" || initial === "roll" ? 0 : 2,
            maximumFractionDigits:
              currency === "KRW" || initial === "roll" ? 0 : 2,
          }}
          aria-live="polite"
          aria-atomic="true"
        />
        <span className="text-base">
          {initial === "roll" ? "점" : currency === "KRW" ? "원" : currency}
        </span>
      </div>
      <div className="flex justify-center gap-3">
        <Button
          aria-label={name + " 빼기"}
          size="icon-lg"
          variant="secondary"
          onClick={() => setN((value) => value - step)}
        >
          <Minus />
        </Button>
        <Button
          aria-label={name + " 더하기"}
          size="icon-lg"
          variant="secondary"
          onClick={() => setN((value) => value + step)}
        >
          <Plus />
        </Button>
      </div>
    </div>
  )
}
