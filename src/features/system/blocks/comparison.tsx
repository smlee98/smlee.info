"use client"

import { useEffect, useId, useRef, useState } from "react"
import { addDays, differenceInCalendarDays, format, subDays } from "date-fns"
import { RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { DateRange } from "@/components/ui/calendar"
import { LineChart } from "@/components/ui/chart"
import { DateRangePicker } from "@/components/ui/date-picker"
import { NumberValue } from "@/components/ui/number-value"

type DailyValues = Readonly<Record<string, number | null>>
const sampleStart = new Date(2026, 11, 3)
const sample: DailyValues = Object.fromEntries(
  [
    584,
    734,
    662,
    803,
    614,
    921,
    799,
    751,
    887,
    null,
    970,
    860,
    1380,
    1035,
    714,
    1148,
    867,
    1256,
    1130,
    1542,
    1476,
  ].map((value, i) => [format(addDays(sampleStart, i), "yyyy-MM-dd"), value])
)
const exampleRange = {
  from: new Date(2026, 11, 17),
  to: new Date(2026, 11, 23),
}
const series = [
  {
    key: "current",
    label: "선택 기간",
    color: "var(--ui-solid,var(--ui-action,#2563eb))",
  },
  { key: "previous", label: "직전 기간", color: "#0d9f89" },
] as const
type Key = (typeof series)[number]["key"]

export default function Example({
  daily = sample,
  initialRange = exampleRange,
}: {
  daily?: DailyValues
  initialRange?: Required<DateRange>
} = {}) {
  const title = useId()
  const [range, setRange] = useState<DateRange | undefined>(initialRange)
  const [hidden, hide] = useState<Key>()
  const panel = useRef<HTMLDivElement>(null)
  const [width, resize] = useState(292)
  useEffect(() => {
    if (!panel.current) return
    const observer = new ResizeObserver(([entry]) =>
      resize(Math.max(202, Math.round(entry.contentRect.width / 1.48)))
    )
    observer.observe(panel.current)
    return () => observer.disconnect()
  }, [])
  const day = (date: Date) => daily[format(date, "yyyy-MM-dd")] ?? null
  const label = (date: Date) => format(date, "MM.dd")
  const days = range?.to
    ? differenceInCalendarDays(range.to, range.from) + 1
    : 0
  const start = range?.from ?? initialRange.from
  const data = Array.from(
    { length: days > 0 && days <= 31 ? days : 0 },
    (_, i) => {
      const date = addDays(start, i)
      return {
        label: label(date),
        current: day(date),
        previous: day(subDays(date, days)),
      }
    }
  )
  const visible = series.filter((s) => s.key !== hidden)
  const hasMissing = visible.some(({ key }) =>
    data.some((row) => row[key] === null)
  )
  return (
    <section
      aria-labelledby={title}
      className="studio-block max-w-[54rem] text-sm"
      data-block-preview="comparison"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 p-4 @min-[36rem]:px-6">
        <div>
          <h3 id={title} className="text-base font-semibold tracking-tight">
            방문자 수 비교
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            같은 일수의 직전 기간과 비교해요.
          </p>
        </div>
        <div className="flex max-w-full min-w-0 flex-wrap items-center gap-1.5 [&>button:first-child]:h-9 [&>button:first-child]:max-w-full [&>button:first-child]:gap-1.5 [&>button:first-child]:px-2.5 [&>button:first-child]:text-xs @max-[17rem]:[&>button:first-child]:gap-1 @max-[17rem]:[&>button:first-child]:px-1.5 @max-[17rem]:[&>button:first-child]:text-xs">
          <DateRangePicker value={range} onValueChange={setRange} />
          <Button
            type="button"
            size="icon-sm"
            aria-label="비교 기간 초기화"
            variant="ghost"
            onClick={() => {
              setRange(initialRange)
              hide(undefined)
            }}
          >
            <RotateCcw aria-hidden className="size-3.5" />
          </Button>
        </div>
      </header>
      <div className="grid grid-cols-1 items-center gap-4 p-4 @min-[36rem]:p-6 @min-[43rem]:grid-cols-[12rem_minmax(0,1fr)] @min-[43rem]:gap-6">
        <div
          role="group"
          aria-label="표시할 기간"
          className="grid gap-2 @min-[22rem]:grid-cols-2 @min-[43rem]:grid-cols-1"
        >
          {series.map(({ key, label: text, color }) => {
            const from = key === "current" ? start : subDays(start, days)
            const values = data.flatMap((row) => row[key] ?? [])
            const missing = data.length - values.length
            const sum = values.reduce((a, b) => a + b, 0)
            return (
              <button
                type="button"
                key={key}
                aria-label={text + " 표시"}
                aria-pressed={key !== hidden}
                onClick={() => hide(key === hidden ? undefined : key)}
                className="grid min-w-0 gap-1 rounded-2xl border border-border/70 p-3 text-start transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-muted/50 motion-reduce:transition-none"
              >
                <span className="flex items-center gap-1.5 text-[13px] font-medium">
                  <span
                    className="size-2 rounded-full"
                    style={{
                      backgroundColor:
                        key === hidden ? "var(--muted-foreground)" : color,
                    }}
                  />
                  {text}
                  {key === hidden && (
                    <span className="text-muted-foreground">· 숨김</span>
                  )}
                </span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {data.length
                    ? label(from) + " – " + label(addDays(from, days - 1))
                    : "기간 미정"}
                </span>
                <span className="mt-1 flex flex-wrap items-baseline gap-1 text-xs">
                  {values.length ? (
                    <>
                      <NumberValue
                        value={sum}
                        className="text-xl font-semibold tracking-tight"
                      />
                      명
                    </>
                  ) : (
                    "기록 없음"
                  )}
                  {missing > 0 && values.length > 0 && (
                    <span className="ms-auto text-xs text-muted-foreground">
                      {missing}일 누락
                    </span>
                  )}
                </span>
              </button>
            )
          })}
        </div>
        <div ref={panel} className="min-w-0">
          {data.length ? (
            <LineChart
              key={start.getTime() + ":" + days}
              data={data}
              series={visible}
              title="선택한 날짜별 방문 추이"
              unit="명"
              showLegend={false}
              plotWidth={width}
              className="max-w-none gap-0 border-0 bg-transparent p-0 [&_figcaption]:sr-only [&_svg]:max-h-[16rem]"
            />
          ) : null}
          <p
            role="status"
            className="mt-2 text-xs/5 break-keep text-muted-foreground"
          >
            {!days
              ? "시작일과 종료일을 모두 선택하세요."
              : !data.length
                ? "최대 31일까지 비교할 수 있어요."
                : hasMissing
                  ? "기록이 없는 날은 합계에서 빼고 선을 끊어 표시해요."
                  : "기간 카드를 눌러 한쪽만 볼 수 있어요."}
          </p>
        </div>
      </div>
    </section>
  )
}
