"use client"

import { useState } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export function RadioExample({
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
      className="grid w-full max-w-64 gap-3"
      onSubmit={(event) => event.preventDefault()}
    >
      <output className="grid gap-0.5 px-2.5" aria-live="polite">
        <span className="text-xs font-medium text-muted-foreground">
          도착 예정
        </span>
        <strong
          key={current}
          className="text-xl/7 font-semibold tracking-tight motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in motion-safe:slide-in-from-bottom-1"
        >
          {current === "일반 배송" ? "2~3일 안에 도착해요." : "내일 도착해요."}
        </strong>
      </output>
      <RadioGroup
        disabled={disabled}
        value={current}
        onValueChange={(delivery) =>
          onEdit ? onEdit({ delivery }) : setDelivery(delivery)
        }
        aria-label="배송 방법"
        name="delivery"
        className="gap-2"
      >
        {["일반 배송", "빠른 배송"].map((label, index) => (
          <label
            key={label}
            className="flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-3 py-3 text-[15px]/6 has-[:disabled]:cursor-not-allowed has-[[data-state=checked]]:bg-card has-[[data-state=checked]]:shadow-sm motion-safe:transition-[box-shadow,background-color]"
          >
            <RadioGroupItem
              value={label}
              className="mt-0.5 size-5"
              aria-label={label}
              aria-description={index ? "배송비 3,000원" : "무료"}
            />
            <span className="grid">
              <span className="font-medium">{label}</span>
              <span className="text-[13px]/5 text-muted-foreground">
                {index ? "오늘 출발해 내일 받아요." : "출고 후 2~3일 걸려요."}
              </span>
            </span>
            <span className="ms-auto shrink-0 text-[13px] font-medium tabular-nums">
              {index ? "+3,000원" : "무료"}
            </span>
          </label>
        ))}
      </RadioGroup>
    </form>
  )
}

export function CycleExample() {
  const [cycle, setCycle] = useState("월간")
  return (
    <div className="grid w-full max-w-56 gap-3">
      <RadioGroup
        value={cycle}
        onValueChange={setCycle}
        aria-label="결제 주기"
        name="cycle"
        className="grid grid-cols-2 gap-1.5 rounded-2xl bg-muted p-1"
      >
        {["월간", "연간"].map((item) => (
          <label
            key={item}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl text-[15px] font-medium text-muted-foreground transition-colors has-[[data-state=checked]]:bg-card has-[[data-state=checked]]:font-semibold has-[[data-state=checked]]:text-foreground has-[[data-state=checked]]:shadow-(--ui-shadow-field) motion-reduce:transition-none pointer-coarse:min-h-11"
          >
            <RadioGroupItem value={item} />
            {item}
          </label>
        ))}
      </RadioGroup>
      <div className="grid grid-cols-12 gap-1" aria-hidden>
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="h-3 rounded-sm"
            style={{
              background:
                cycle === "연간" || i === 0
                  ? "var(--ui-action,var(--primary))"
                  : "var(--muted)",
            }}
          />
        ))}
      </div>
      <output className="grid gap-1 text-center tabular-nums">
        <span className="text-lg font-semibold tracking-tight">
          {cycle === "월간" ? "월 12,000원" : "월 9,900원"}
        </span>
        <span className="text-xs text-muted-foreground">
          {cycle === "월간" ? "한 명당 매월 결제" : "한 명당 연 118,800원 결제"}
        </span>
      </output>
    </div>
  )
}
