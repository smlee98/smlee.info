"use client"

import { useEffect, useId, useRef, useState } from "react"
import { addDays, differenceInCalendarDays, format, subDays } from "date-fns"
import { RotateCcw } from "lucide-react"

import type { DateRange } from "@/components/ui/calendar"
import { chartColors, LineChart } from "@/components/ui/chart"
import { DateRangePicker } from "@/components/ui/date-picker"
import { NumberValue } from "@/components/ui/number-value"
import { Button } from "@/components/sml/button"
import { ChartValues, chartValueSpace } from "@/components/sml/chart-values"

export type DailyValues = Readonly<Record<string, number | null>>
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
    color: chartColors[0],
  },
  { key: "previous", label: "직전 기간", color: chartColors[1] },
] as const
type Key = (typeof series)[number]["key"]

function lengthInDays(range?: DateRange) {
  return range?.to
    ? Math.max(0, differenceInCalendarDays(range.to, range.from) + 1)
    : 0
}
const label = (date: Date) => format(date, "MM.dd")

// Compare the nth day of each period. Outside a shorter period there is
// no observation, not an observed zero and not a missing day in that period.
export function comparePeriods(
  daily: DailyValues,
  range?: DateRange,
  comparison?: DateRange
) {
  const days = lengthInDays(range)
  const previousDays = lengthInDays(comparison)
  if (
    !range ||
    !comparison ||
    !days ||
    !previousDays ||
    Math.max(days, previousDays) > 31
  )
    return []
  const day = (date: Date) => daily[format(date, "yyyy-MM-dd")] ?? null
  return Array.from({ length: Math.max(days, previousDays) }, (_, i) => {
    const a = i < days ? addDays(range.from, i) : null
    const b = i < previousDays ? addDays(comparison.from, i) : null
    return {
      label: (a ? label(a) : "—") + " / " + (b ? label(b) : "—"),
      current: a ? day(a) : null,
      previous: b ? day(b) : null,
    }
  })
}

export function Comparison({
  day,
  onDay,
  daily = sample,
  initialRange = exampleRange,
}: {
  day?: Date
  onDay: (date: Date) => void
  daily?: DailyValues
  initialRange?: Required<DateRange>
}) {
  const title = useId()
  const [range, setRange] = useState<DateRange | undefined>(initialRange)
  const [manual, setManual] = useState(false)
  const [other, setOther] = useState<DateRange>()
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
  const days = lengthInDays(range)
  const start = range?.from ?? initialRange.from
  const prior = { from: subDays(start, days), to: subDays(start, 1) }
  const comparison = manual ? other : prior
  const previousDays = lengthInDays(comparison)
  const data = comparePeriods(daily, range, comparison)
  const offset = day ? differenceInCalendarDays(day, start) : undefined
  const index =
    offset === undefined
      ? undefined
      : data[offset]
        ? offset
        : ((offset % 7) + 7) % 7
  const chosen = index === undefined ? undefined : data[index]
  const difference =
    chosen?.current != null && chosen.previous != null
      ? chosen.current - chosen.previous
      : null
  const periods = [
    series[0],
    { ...series[1], label: manual ? "비교 기간" : series[1].label },
  ]
  const visible = periods.filter((s) => s.key !== hidden)
  const hasMissing = visible.some(({ key }) =>
    data.some(
      (row, i) =>
        i < (key === "current" ? days : previousDays) && row[key] === null
    )
  )
  return (
    <section
      aria-labelledby={title}
      className="@container min-w-0 text-sm"
      data-block-preview="comparison"
    >
      <header className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div>
          <h3 id={title} className="text-base font-semibold tracking-tight">
            방문자 수 비교
          </h3>
          <button
            type="button"
            className="mt-1 flex min-h-8 items-center gap-2 rounded-lg text-xs font-medium text-(--ui-secondary-fg,var(--foreground)) focus-visible:outline-2 focus-visible:outline-ring"
            aria-pressed={manual}
            onClick={() => {
              if (!manual) setOther(prior)
              setManual(!manual)
              hide(undefined)
            }}
          >
            {manual ? "직전 기간과 자동 비교" : "비교 기간 직접 선택"}
          </button>
        </div>
        <div className="flex max-w-full min-w-0 flex-wrap items-center gap-1.5 [&>button:not(:last-child)]:h-9 [&>button:not(:last-child)]:max-w-full [&>button:not(:last-child)]:gap-1.5 [&>button:not(:last-child)]:px-2.5 [&>button:not(:last-child)]:text-xs @max-[17rem]:[&>button:not(:last-child)]:gap-1 @max-[17rem]:[&>button:not(:last-child)]:px-1.5 @max-[17rem]:[&>button:not(:last-child)]:text-xs">
          <DateRangePicker value={range} onValueChange={setRange} />
          {manual && (
            <DateRangePicker
              label="비교 기간 선택"
              value={other}
              onValueChange={setOther}
            />
          )}
          <Button
            type="button"
            size="icon-sm"
            aria-label="비교 기간 초기화"
            variant="ghost"
            onClick={() => {
              setRange(initialRange)
              setManual(false)
              setOther(undefined)
              hide(undefined)
            }}
          >
            <RotateCcw aria-hidden className="size-3.5" />
          </Button>
        </div>
      </header>
      <div className="grid grid-cols-1 items-center gap-4 py-3 @min-[43rem]:grid-cols-[12rem_minmax(0,1fr)] @min-[43rem]:gap-6">
        <div
          role="group"
          aria-label="표시할 기간"
          className="grid gap-2 @min-[22rem]:grid-cols-2 @min-[43rem]:grid-cols-1"
        >
          {periods.map(({ key, label: text, color }) => {
            const from = key === "current" ? start : comparison?.from
            const length = key === "current" ? days : previousDays
            const values = data.flatMap((row) => row[key] ?? [])
            const missing = length - values.length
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
                  {data.length && from
                    ? label(from) + " – " + label(addDays(from, length - 1))
                    : "기간 미정"}
                </span>
                <span className="mt-1 flex flex-wrap items-baseline gap-1 text-xs">
                  {values.length ? (
                    <>
                      <NumberValue
                        value={sum}
                        className="text-xl font-semibold tracking-tight"
                      />
                      명 · {values.length}일 집계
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
              key={[
                start.getTime(),
                days,
                comparison?.from.getTime(),
                previousDays,
              ].join(":")}
              data={data}
              series={visible}
              title="선택한 날짜별 방문 추이"
              formatAxisLabel={(dates) => {
                const [current, previous] = dates.split(" / ")
                return hidden === "current" || current === "—"
                  ? previous
                  : current
              }}
              unit="명"
              showLegend={false}
              plotWidth={width}
              tooltip={ChartValues}
              selectedPoint={chosen ? index : undefined}
              onPointSelect={(i) => onDay(addDays(start, i))}
              className={
                chartValueSpace +
                " max-w-none gap-0 [&_figcaption]:sr-only [&_svg]:max-h-[16rem]"
              }
            />
          ) : null}
          {chosen && (
            <div className="grid gap-1 pt-2 text-sm tabular-nums">
              <strong>{chosen.label}</strong>
              <span>
                {hidden !== "current" &&
                  "선택 기간 " +
                    (chosen.current === null
                      ? "미집계"
                      : chosen.current + "명")}{" "}
                {hidden !== "previous" &&
                  "직전 기간 " +
                    (chosen.previous === null
                      ? "미집계"
                      : chosen.previous + "명")}
              </span>
              {!hidden && (
                <span>
                  {difference === null
                    ? "비교할 기록이 없어요."
                    : "변화 " +
                      difference.toLocaleString("ko-KR", {
                        signDisplay: "always",
                      }) +
                      "명"}
                </span>
              )}
            </div>
          )}
          <p
            role="status"
            className="mt-2 text-xs/5 break-keep text-muted-foreground"
          >
            {!days || !previousDays
              ? "시작일과 종료일을 모두 선택하세요."
              : !data.length
                ? "최대 31일까지 비교할 수 있어요."
                : days !== previousDays
                  ? "시작일부터 나란히 비교해요. 기간 밖이나 기록이 없는 날은 비워 뒀어요."
                  : hasMissing
                    ? "기록이 없는 날은 합계에서 빼고 선을 끊어 표시해요."
                    : "기간 카드를 눌러 한쪽만 볼 수 있어요."}
          </p>
        </div>
      </div>
    </section>
  )
}
