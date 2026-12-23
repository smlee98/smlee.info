"use client"

import { useState } from "react"
import { Minus, Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import { NumberValue } from "@/components/ui/number-value"

export default function Example({
  currency = "KRW",
}: { currency?: "KRW" | "USD" | "EUR" } = {}) {
  const [n, setN] = useState(99000)
  return (
    <div className="flex items-center gap-4">
      <Button
        aria-label={currency === "KRW" ? "천 원 빼기" : "1,000 빼기"}
        size="icon-sm"
        variant="secondary"
        onClick={() => setN(n - 1000)}
      >
        <Minus />
      </Button>
      <NumberValue
        className="min-w-24 text-center text-xl font-semibold"
        value={n}
        options={{ style: "currency", currency }}
        aria-live="polite"
      />
      <Button
        aria-label={currency === "KRW" ? "천 원 더하기" : "1,000 더하기"}
        size="icon-sm"
        variant="secondary"
        onClick={() => setN(n + 1000)}
      >
        <Plus />
      </Button>
    </div>
  )
}
