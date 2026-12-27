"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { chartColors, PieChart } from "@/components/ui/chart"
import { NumberValue } from "@/components/ui/number-value"

const sample = [
  { label: "검색", visits: 3864 },
  { label: "직접 방문", visits: 2120 },
  { label: "추천 링크", visits: 1384 },
  { label: "소셜 미디어", visits: 765 },
]
const format = new Intl.NumberFormat("ko-KR")
const percent = new Intl.NumberFormat("ko-KR", {
  style: "percent",
  maximumFractionDigits: 1,
})
type Source = { label: string; visits: number }
export default function Example({
  sources = sample,
  onSelect,
}: {
  sources?: readonly Source[]
  onSelect?: (source: Source) => void
} = {}) {
  const id = useId()
  const [choice, choose] = useState(0)
  const active = sources[choice] ? choice : 0
  const source = sources[active]
  const total = sources.reduce((a, b) => a + b.visits, 0)
  function select(index: number) {
    choose(index)
    onSelect?.(sources[index])
  }
  return (
    <section
      className="studio-block studio-block-padded max-w-[26rem] text-sm"
      data-block-preview="acquisition"
      aria-labelledby={id}
    >
      <header className="flex items-baseline justify-between gap-2">
        <h3 id={id} className="text-base font-semibold tracking-tight">
          유입 경로
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          12.17–12.23 · {format.format(total)}명
        </span>
      </header>
      {total > 0 ? (
        <>
          <PieChart
            className="mx-auto max-w-72 gap-0 border-0 bg-transparent p-0 [&_figcaption]:sr-only"
            data={sources}
            title="경로별 방문자"
            series={[{ key: "visits", label: "방문" }]}
            innerRadius={50}
            selectedSlice={active}
            onSliceSelect={select}
            showLegend={false}
            unit="명"
          />
          <div
            role="group"
            aria-label="유입 경로 선택"
            className="mt-2 grid gap-1"
          >
            {sources.map(({ label, visits }, i) => (
              <Button
                type="button"
                key={label}
                size="sm"
                variant="ghost"
                aria-pressed={i === active}
                onClick={() => select(i)}
                className="h-auto min-h-10 min-w-0 justify-start gap-2 px-3 text-[13px] aria-pressed:bg-muted aria-pressed:ring-1 aria-pressed:ring-border pointer-coarse:min-h-11"
              >
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: chartColors[i % chartColors.length],
                  }}
                />
                <span className="min-w-0 flex-1 truncate text-start">
                  {label}
                </span>
                <span className="tabular-nums">{format.format(visits)}명</span>
                <span className="flex min-w-[4.5rem] items-center justify-end gap-1 tabular-nums">
                  {i === active && <Check className="size-3!" aria-hidden />}
                  {percent.format(visits / total)}
                </span>
              </Button>
            ))}
          </div>
          <dl
            aria-live="polite"
            className="mt-4 grid grid-cols-2 divide-x divide-border/75 border-t border-border/65 pt-4"
          >
            <div className="pe-2">
              <dt className="text-xs break-keep text-muted-foreground">
                {source.label}
              </dt>
              <dd className="mt-1 font-semibold">
                <NumberValue
                  value={source.visits}
                  className="text-xl tracking-tight"
                />
                명
              </dd>
            </div>
            <div className="ps-4">
              <dt className="text-xs text-muted-foreground">나머지 경로</dt>
              <dd className="mt-1 font-semibold">
                <NumberValue
                  value={total - source.visits}
                  className="text-xl tracking-tight"
                />
                명
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p
          role="status"
          className="py-12 text-center text-sm text-muted-foreground"
        >
          {format.format(total)}명 · 아직 방문 기록이 없어요.
        </p>
      )}
    </section>
  )
}
