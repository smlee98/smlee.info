"use client"

import { useState } from "react"

import { Button } from "@/components/ui/button"
import { NumberRoll } from "@/registry/transformed/components/number-roll"

export default function NumberRollDemo() {
  const [value, setValue] = useState(2499)

  return (
    <div className="flex items-center gap-4">
      <Button
        variant="outline"
        size="icon"
        aria-label="100 빼기"
        onClick={() => setValue((v) => v - 100)}
      >
        −
      </Button>
      <span className="min-w-24 text-center text-3xl font-semibold tracking-tight">
        <NumberRoll value={value} />
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="100 더하기"
        onClick={() => setValue((v) => v + 100)}
      >
        +
      </Button>
    </div>
  )
}
