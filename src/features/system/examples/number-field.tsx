"use client"

import { useState } from "react"

import { NumberField } from "@/components/ui/number-field"

export default function Example() {
  const [amount, setAmount] = useState("9900")
  return (
    <div className="grid w-full max-w-56 gap-2">
      <NumberField
        label="예산"
        name="budget"
        min={0}
        step={100}
        max={10_000_000}
        value={amount}
        onChange={(event) => setAmount(event.currentTarget.value)}
      />
      <output className="text-right text-xs text-muted-foreground tabular-nums">
        {amount
          ? Number(amount).toLocaleString("ko-KR") + "원"
          : "예산 금액을 입력해 주세요."}
      </output>
    </div>
  )
}
