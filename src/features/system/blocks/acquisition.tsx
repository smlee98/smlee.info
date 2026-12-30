"use client"

import { useId, useState } from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { chartColors } from "@/components/ui/chart"
import { NumberValue } from "@/components/ui/number-value"

const sample = [
  { label: "검색", visits: 3864 },
  { label: "직접 방문", visits: 2120 },
  { label: "추천 링크", visits: 1384 },
  { label: "소셜 미디어", visits: 765 },
]
const format = new Intl.NumberFormat("ko-KR")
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
      className="mx-auto w-full max-w-[34rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
      data-block-preview="acquisition"
      aria-labelledby={id}
    >
      <header className="flex items-baseline justify-between gap-2">
        <h3 id={id} className="text-xl font-semibold tracking-tight">
          유입 경로
        </h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          12.17–12.23 · {format.format(total)}명
        </span>
      </header>
      {total > 0 ? (
        <>
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
            <strong className="text-3xl tracking-tight tabular-nums">
              {format.format(source.visits)}명
            </strong>
            <span className="text-sm text-muted-foreground">
              전체 방문 {format.format(total)}명 중{" "}
              {((source.visits / total) * 100).toFixed(1)}%
            </span>
          </div>
          <div
            className="mt-3 flex h-11 overflow-hidden rounded-full"
            role="group"
            aria-label="경로별 방문자"
            tabIndex={0}
            onKeyDown={(event) => {
              if (
                ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
              ) {
                event.preventDefault()
                select(
                  event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? sources.length - 1
                      : (active +
                          (event.key === "ArrowRight" ? 1 : -1) +
                          sources.length) %
                        sources.length
                )
              } else if (event.key === "Enter") select(active)
            }}
          >
            {sources.map((s, index) => (
              <button
                key={s.label}
                type="button"
                aria-pressed={index === active}
                aria-label={s.label + " " + format.format(s.visits) + "명"}
                onClick={() => select(index)}
                className={
                  index === active
                    ? "bg-primary ring-ring ring-inset focus-visible:ring-2"
                    : "bg-muted ring-ring ring-inset focus-visible:ring-2"
                }
                style={{ width: (s.visits / total) * 100 + "%" }}
              />
            ))}
          </div>
          <div
            role="group"
            aria-label="유입 경로 선택"
            className="mt-6 grid gap-1"
          >
            {sources.map(({ label, visits }, i) => (
              <Button
                type="button"
                key={label}
                size="sm"
                variant="ghost"
                aria-pressed={i === active}
                onClick={() => select(i)}
                className="h-auto min-h-10 min-w-0 justify-start gap-2 px-3 text-[15px] aria-pressed:bg-muted pointer-coarse:min-h-11 [&_[data-slot=button-label]]:w-full"
              >
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: chartColors[i % chartColors.length],
                  }}
                />
                <span className="min-w-0 flex-1 text-start break-keep">
                  {label}
                </span>
                <span className="shrink-0 tabular-nums">
                  {format.format(visits)}명
                </span>
                <span className="grid size-3 shrink-0 place-items-center">
                  {i === active && <Check className="size-3!" aria-hidden />}
                </span>
              </Button>
            ))}
          </div>
          <dl
            aria-live="polite"
            className="mt-4 border-t border-border/65 pt-4 text-sm/6 break-keep"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <dt className="text-muted-foreground">나머지 경로 합계</dt>
              <dd className="font-semibold tabular-nums">
                <NumberValue value={total - source.visits} />명
              </dd>
            </div>
            <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-2">
              <dt className="text-muted-foreground">{source.label}</dt>
              <dd className="font-semibold tabular-nums">
                {source.visits * 2 === total ? (
                  "나머지와 같아요."
                ) : (
                  <>
                    <span className="font-normal">나머지 경로보다 </span>
                    <span className="whitespace-nowrap">
                      {format.format(Math.abs(total - source.visits * 2))}
                      {source.visits * 2 > total
                        ? "명 더 많아요."
                        : "명 더 적어요."}
                    </span>
                  </>
                )}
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
