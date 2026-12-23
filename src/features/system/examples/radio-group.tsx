"use client"

import { useState } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function Example() {
  const [delivery, setDelivery] = useState("일반 배송")
  return (
    <div className="grid gap-3">
      <RadioGroup
        value={delivery}
        onValueChange={setDelivery}
        aria-label="배송 방법"
        name="delivery"
      >
        {["일반 배송", "빠른 배송"].map((label) => (
          <label
            key={label}
            className="flex cursor-pointer items-center gap-2 text-sm"
          >
            <RadioGroupItem value={label} />
            {label}
          </label>
        ))}
      </RadioGroup>
      <output className="min-w-26 text-xs text-muted-foreground">
        {delivery === "일반 배송" ? "2~3일 안에 도착해요." : "내일 도착해요."}
      </output>
    </div>
  )
}
