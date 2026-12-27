"use client"

import { useState } from "react"

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function Example() {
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
            className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-xl text-[13px] font-medium text-muted-foreground transition-colors has-[[data-state=checked]]:bg-card has-[[data-state=checked]]:font-semibold has-[[data-state=checked]]:text-foreground has-[[data-state=checked]]:shadow-(--ui-shadow-field) motion-reduce:transition-none pointer-coarse:min-h-11"
          >
            <RadioGroupItem value={item} />
            {item}
          </label>
        ))}
      </RadioGroup>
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
