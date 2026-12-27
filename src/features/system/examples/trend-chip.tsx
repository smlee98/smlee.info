"use client"

import { useState } from "react"
import { RadioGroup } from "radix-ui"

import { TrendChip } from "@/components/ui/number-value"

const metrics = [
  { label: "방문자 수", week: 0.154, month: 0, inverted: false },
  { label: "처리 시간", week: -0.021, month: 0.08, inverted: true },
  { label: "완료율", week: 0, month: 0.054, inverted: false },
]
export default function Example() {
  const [period, setPeriod] = useState<"week" | "month">("week")
  return (
    <div className="grid w-full max-w-56 gap-4">
      <RadioGroup.Root
        aria-label="비교 기간"
        orientation="horizontal"
        value={period}
        onValueChange={(v) => {
          if (v === "week" || v === "month") setPeriod(v)
        }}
        className="grid w-full grid-cols-2 gap-1 rounded-[14px] bg-muted p-1"
      >
        {(["week", "month"] as const).map((value) => (
          <RadioGroup.Item
            key={value}
            value={value}
            onFocus={(event) => {
              // Roving focus may arrive after a very short arrow press has ended.
              if (event.currentTarget.matches(":focus-visible"))
                setPeriod(value)
            }}
            className="h-8 rounded-[10px] text-xs font-medium text-muted-foreground transition-colors focus-visible:outline-2 focus-visible:outline-ring data-[state=checked]:bg-card data-[state=checked]:text-foreground data-[state=checked]:shadow-xs motion-reduce:transition-none"
          >
            {value === "week" ? "지난주 대비" : "지난달 대비"}
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
      <dl
        aria-live="polite"
        aria-atomic="true"
        className="grid gap-2.5 text-sm"
      >
        {metrics.map(({ label, inverted, ...deltas }) => {
          const delta = deltas[period]
          return (
            <div
              key={label}
              className="flex items-center justify-between gap-2"
            >
              <dt>{label}</dt>
              <dd className="inline-flex items-center gap-1.5">
                <span className="text-xs text-muted-foreground">
                  {delta === 0
                    ? "변동 없음"
                    : delta > 0 !== inverted
                      ? "개선"
                      : "악화"}
                </span>
                <TrendChip value={delta} inverted={inverted} />
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
