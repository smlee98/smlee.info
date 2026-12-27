"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { NumberValue } from "@/components/ui/number-value"

export default function Example({
  currency = "KRW",
  initialValue = 99000,
}: { initialValue?: number; currency?: "KRW" | "USD" | "EUR" } = {}) {
  const [n, setN] = useState(initialValue)
  return (
    <div className="flex w-full max-w-64 items-center justify-between gap-2">
      <Button
        aria-label={currency === "KRW" ? "천 원 빼기" : "1,000 빼기"}
        size="icon-sm"
        variant="secondary"
        onClick={() => setN((value) => value - 1000)}
      >
        <Minus />
      </Button>
      <NumberValue
        className="min-w-0 text-center text-lg font-semibold whitespace-nowrap"
        value={n}
        options={{ style: "currency", currency }}
        aria-live="polite"
        aria-atomic="true"
      />
      <Button
        aria-label={currency === "KRW" ? "천 원 더하기" : "1,000 더하기"}
        size="icon-sm"
        variant="secondary"
        onClick={() => setN((value) => value + 1000)}
      >
        <Plus />
      </Button>
    </div>
  )
}
