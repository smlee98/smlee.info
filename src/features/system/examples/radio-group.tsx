"use client"

import { useState } from "react"
import { Package, Truck } from "lucide-react"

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
    <form
      className="grid w-full max-w-64 gap-2"
      onSubmit={(event) => event.preventDefault()}
    >
      <RadioGroup
        disabled={disabled}
        value={current}
        onValueChange={(delivery) =>
          onEdit ? onEdit({ delivery }) : setDelivery(delivery)
        }
        aria-label="배송 방법"
        name="delivery"
        className="gap-1"
      >
        {["일반 배송", "빠른 배송"].map((label, index) => (
          <label
            key={label}
            className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors has-[:disabled]:cursor-not-allowed has-[[data-state=checked]]:bg-muted has-[[data-state=checked]]:font-medium motion-reduce:transition-none"
          >
            <RadioGroupItem
              value={label}
              aria-label={label}
              aria-description={index ? "배송비 3,000원" : "무료"}
            />
            {index ? (
              <Truck aria-hidden className="size-5" />
            ) : (
              <Package aria-hidden className="size-5" />
            )}
            {label}
            <span className="ms-auto text-[13px] text-muted-foreground tabular-nums">
              {index ? "3,000원" : "무료"}
            </span>
          </label>
        ))}
      </RadioGroup>
      <output className="min-w-26 border-t border-border/70 px-2.5 pt-2.5 text-[13px] text-muted-foreground">
        {current === "일반 배송" ? "2~3일 안에 도착해요." : "내일 도착해요."}
      </output>
    </form>
  )
}
