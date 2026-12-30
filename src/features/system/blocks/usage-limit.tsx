"use client"

import { useId, useState } from "react"

import { NumberValue } from "@/components/ui/number-value"
import { Progress } from "@/components/ui/progress"
import { Segment, SegmentItem } from "@/components/sml/segment"
import { Slider } from "@/components/sml/slider"
import { Switch } from "@/components/sml/switch"

const format = new Intl.NumberFormat("ko-KR")

export default function Example() {
  const id = useId()
  const [mode, setMode] = useState("current")
  const [notify, setNotify] = useState(true)
  const [threshold, setThreshold] = useState(80)
  const rows = [
    { label: "공유 문서", size: 42, color: "bg-sky-500" },
    {
      label: "첨부 파일",
      size: mode === "over" ? 57 : 24,
      color: "bg-indigo-500",
    },
    { label: "버전 기록", size: 12, color: "bg-violet-500" },
  ]
  const limit = 100
  const total = rows.reduce((sum, row) => sum + row.size, 0)
  const percent = Math.round((total / limit) * 100)
  const remaining = limit - total
  const warning = notify && total >= (threshold * limit) / 100
  return (
    <section
      data-block-preview="usage-limit"
      aria-labelledby={id}
      className="mx-auto w-full max-w-[44rem] min-w-0 py-4 text-sm [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="flex flex-wrap items-center gap-2.5">
        <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] @min-[26rem]:basis-auto">
          <p className="text-xs text-muted-foreground">Studio · 저장 공간</p>
          <h3 id={id} className="text-xl/7 font-semibold tracking-tight">
            사용량 한도
          </h3>
        </div>
        <Segment
          type="single"
          aria-label="사용량 예시"
          value={mode}
          onValueChange={(value) => {
            if (value) setMode(value)
          }}

          className="mt-1 w-44 @min-[26rem]:mt-0"
        >
          <SegmentItem className="flex-none" value="current">
            현재
          </SegmentItem>
          <SegmentItem value="over">초과 예시</SegmentItem>
        </Segment>
      </header>
      <div className="mt-4 grid min-w-0 gap-4 @min-[34rem]:grid-cols-[1.05fr_1fr]">
        <div className="min-w-0 py-1">
          <p className="text-sm font-medium text-muted-foreground">
            이번 달 사용량
          </p>
          <p
            role="status"
            className={
              "mt-1 text-lg/6 font-semibold tracking-tight break-keep tabular-nums @min-[16rem]:text-xl/7 " +
              (remaining < 0 ? "text-rose-800 dark:text-rose-300" : "")
            }
          >
            {remaining < 0
              ? "한도를 " + format.format(-remaining) + " GB 넘었어요."
              : format.format(remaining) + " GB 더 사용할 수 있어요."}
          </p>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-2 text-sm text-muted-foreground tabular-nums">
            <p>
              <NumberValue value={total} /> GB / {limit} GB
            </p>
            <span>{percent}%</span>
          </div>
          <div className="relative mt-5 pb-6">
            <Progress
              value={total}
              max={limit}
              aria-label="저장 공간 사용량"
              aria-valuetext={
                total +
                "GB 사용 중, 한도 " +
                limit +
                "GB" +
                (notify ? ", 알림 기준 " + threshold + "%" : "")
              }
              indicatorClassName={
                remaining < 0
                  ? "bg-rose-500"
                  : warning
                    ? "bg-amber-500"
                    : undefined
              }
            />
            <Slider
              min={50}
              max={100}
              step={5}
              value={[threshold]}
              labels={["알림 기준 (%)"]}
              disabled={!notify}
              onValueChange={([value]) => setThreshold(value)}
              style={{
                position: "absolute",
                right: 0,
                top: "-1.25rem",
                width: "50%",
              }}
              className="[&_[data-slot=slider-track]]:opacity-0 [&_[data-sml-grip]]:opacity-0"
            />
            {notify && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 text-muted-foreground"
              >
                <span
                  style={{ left: threshold + "%" }}
                  className="absolute -top-2 h-5 w-1 -translate-x-1/2 rounded-full bg-foreground ring-1 ring-card"
                />
                <span
                  className="absolute top-3.5 -translate-x-1/2 text-[11px] leading-none whitespace-nowrap tabular-nums"
                  style={{
                    left: "clamp(2rem," + threshold + "%,calc(100% - 2rem))",
                  }}
                >
                  알림 {threshold}%
                </span>
              </span>
            )}
          </div>
          <dl className="mt-3 space-y-2 border-t border-border/65 pt-3 text-sm">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex flex-wrap items-center justify-between gap-x-2"
              >
                <dt className="flex items-center gap-1.5 text-muted-foreground">
                  <span
                    className={"size-1.5 shrink-0 rounded-full " + row.color}
                    aria-hidden
                  />
                  {row.label}
                </dt>
                <dd className="font-medium tabular-nums">
                  {format.format(row.size)} GB
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="min-w-0 border-t border-border pt-4 @min-[34rem]:border-s @min-[34rem]:border-t-0 @min-[34rem]:ps-4">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor={id + "-notification"}
              className="font-semibold break-keep"
            >
              사용량 알림
            </label>
            <Switch
              id={id + "-notification"}
              checked={notify}
              onCheckedChange={setNotify}
              className="shrink-0"
            />
          </div>
          <p className="mt-3 text-sm/6 break-keep text-muted-foreground">
            한도에 가까워지면 알려 드려요.
          </p>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
            <span className="text-muted-foreground">알림 기준</span>
            <span className="font-semibold tabular-nums">
              <input
                type="number"
                className="w-20 rounded-xl border border-input bg-card px-3 py-2 text-[15px] font-semibold ring-ring focus-visible:ring-2"
                min={50}
                max={100}
                aria-label="알림 기준 직접 입력"
                value={threshold}
                disabled={!notify}
                onChange={(e) =>
                  setThreshold(
                    Math.min(100, Math.max(50, Number(e.target.value)))
                  )
                }
              />
              %
            </span>
          </div>

          <p
            role="status"
            className="mt-3 text-sm/6 break-keep text-muted-foreground"
          >
            {!notify
              ? "알림을 껐어요."
              : warning
                ? "현재 사용량이 알림 기준에 도달했어요."
                : "하루 2GB씩 쓰면 약 " +
                  Math.ceil((threshold - total) / 2) +
                  "일 뒤에 알려 드려요."}
          </p>
        </div>
      </div>
    </section>
  )
}
