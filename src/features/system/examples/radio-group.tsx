"use client"

import { useState } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function Example({
  delivery = "일반 배송",
  disabled = false,
  onEdit,
}: {
  delivery?: string
  disabled?: boolean
  onEdit?: (next: { delivery: string }) => void
} = {}) {
  const [local, setDelivery] = useState(delivery)
  const current = onEdit ? delivery : local
  return (
    <div className="grid gap-3">
      <RadioGroup
        disabled={disabled}
        value={current}
        onValueChange={(delivery) =>
          onEdit ? onEdit({ delivery }) : setDelivery(delivery)
        }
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
        {current === "일반 배송" ? "2~3일 안에 도착해요." : "내일 도착해요."}
      </output>
    </div>
  )
}
