"use client"

import { useId, useState } from "react"
import { Gauge } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { NumberValue } from "@/components/ui/number-value"
import { Progress } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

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
      className="studio-block studio-block-padded max-w-[50rem] text-sm"
    >
      <header className="flex flex-wrap items-center gap-2.5">
        <span className="studio-block-icon grid">
          <Gauge className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] @min-[26rem]:basis-auto">
          <p className="text-xs text-muted-foreground">Studio · 저장 공간</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
            사용량 한도
          </h3>
        </div>
        <ToggleGroup
          type="single"
          aria-label="사용량 예시"
          value={mode}
          onValueChange={(value) => {
            if (value) setMode(value)
          }}
          size="sm"
          className="mt-1 max-w-full @min-[26rem]:mt-0"
        >
          <ToggleGroupItem value="current">현재</ToggleGroupItem>
          <ToggleGroupItem value="over">초과 예시</ToggleGroupItem>
        </ToggleGroup>
      </header>
      <div className="mt-4 grid min-w-0 gap-3 @min-[34rem]:grid-cols-[1.05fr_1fr]">
        <div className="min-w-0 rounded-2xl border border-border/65 bg-muted/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              이번 달 사용량
            </p>
            <Badge
              variant="secondary"
              className={
                remaining < 0
                  ? "bg-rose-500/10 text-rose-800 dark:text-rose-300"
                  : "bg-primary/10 text-(--ui-secondary-fg,var(--foreground))"
              }
            >
              {percent}%
            </Badge>
          </div>
          <p className="mt-2 text-lg font-semibold tracking-tight tabular-nums">
            <NumberValue value={total} /> GB{" "}
            <span className="text-xs font-medium text-muted-foreground">
              / {limit} GB
            </span>
          </p>
          <div className="relative mt-3 pb-5">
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
            {notify && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 text-muted-foreground"
              >
                <span
                  style={{ left: threshold + "%" }}
                  className="absolute -top-1 h-3.5 w-0.5 -translate-x-1/2 rounded-full bg-foreground ring-1 ring-card"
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
          <p
            role="status"
            className={
              "mt-1.5 text-xs leading-5 break-keep " +
              (remaining < 0
                ? "font-medium text-rose-800 dark:text-rose-300"
                : "text-muted-foreground")
            }
          >
            {remaining < 0
              ? "한도를 " + format.format(-remaining) + " GB 넘었어요."
              : format.format(remaining) + " GB 더 사용할 수 있어요."}
          </p>
          <dl className="mt-3 space-y-1.5 border-t border-border/65 pt-3 text-xs">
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
        <div className="min-w-0 rounded-2xl border border-border/65 p-4">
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
          <p className="mt-2 text-xs/5 break-keep text-muted-foreground">
            한도에 가까워지면 알려 드려요.
          </p>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-2 text-xs">
            <span className="text-muted-foreground">알림 기준</span>
            <span className="font-semibold tabular-nums">{threshold}%</span>
          </div>
          <Slider
            min={50}
            max={100}
            step={5}
            value={[threshold]}
            labels={["알림 기준 (%)"]}
            disabled={!notify}
            onValueChange={([value]) => setThreshold(value)}
          />
          <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
            <span>50%</span>
            <span>100%</span>
          </div>
          <p
            role="status"
            className={
              "mt-3 rounded-lg px-2.5 py-2 text-xs/5 break-keep " +
              (warning
                ? "bg-amber-500/10 text-amber-900 dark:text-amber-200"
                : "bg-muted/60 text-muted-foreground")
            }
          >
            {!notify
              ? "알림을 껐어요."
              : warning
                ? "현재 사용량이 알림 기준에 도달했어요."
                : "아직 알림 기준에 도달하지 않았어요."}
          </p>
        </div>
      </div>
    </section>
  )
}
