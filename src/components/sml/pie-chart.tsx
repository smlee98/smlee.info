"use client"

import { useId, useState, type CSSProperties } from "react"
import { Eye, EyeOff } from "lucide-react"

import { chartColors, PieChart, RadialChart } from "@/components/ui/chart"
import {
  chartSelectionSpace,
  ChartValues,
  chartValueSpace,
} from "@/components/sml/chart-values"
import { Segment, SegmentItem } from "@/components/sml/segment"

const data = [
  { label: "문서", data: 116, color: "var(--pie-documents)" },
  { label: "검색", data: 58, color: "var(--pie-search)" },
  { label: "대화", data: 26, color: "var(--pie-chat)" },
]
const series = [
  {
    key: "data",
    label: "사용",
  },
]

const total = data.reduce((sum, item) => sum + item.data, 0)

export function Share({
  initial = "pie",
}: { initial?: "pie" | "radial" } = {}) {
  const [mode, setMode] = useState(initial)
  const [radial, setRadial] = useState<number>()
  const id = useId()
  const [selected, select] = useState<string>()
  const [hover, setHover] = useState<string>()
  const [radialPreview, setRadialPreview] = useState<number>()
  const [hidden, setHidden] = useState<string[]>([])
  const visible = data.filter(({ label }) => !hidden.includes(label))
  const shown = visible.reduce((sum, item) => sum + item.data, 0)
  const current = visible.findIndex(({ label }) => label === selected)
  const focus = visible.find((item) => item.label === (hover ?? selected))
  const active = radialPreview ?? radial
  const title =
    "기능별 이용 비중 · " +
    (shown === total ? "" : "표시 중 " + shown + "건 / ") +
    "전체 " +
    total +
    "건"

  function toggle(label: string) {
    setHover(undefined)
    if (hidden.includes(label)) {
      setHidden(hidden.filter((item) => item !== label))
    } else {
      setHidden([...hidden, label])
      if (selected === label) select(undefined)
    }
  }

  return (
    <div
      className="@container grid w-full max-w-[30rem] min-w-0 gap-3"
      style={
        {
          "--pie-documents": chartColors[0],
          "--pie-search": chartColors[1],
          "--pie-chat": chartColors[2],
        } as CSSProperties
      }
    >
      <div className="grid gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <strong className="text-lg">
            {mode === "pie"
              ? (focus?.label ??
                (shown === total ? "전체 이용" : "선택한 항목"))
              : active === undefined
                ? "목표 달성률"
                : data[active].label}
          </strong>
          <span className="text-sm text-muted-foreground">
            {mode === "pie"
              ? shown === total
                ? null
                : "표시 중 " + shown + "건"
              : "각 항목 100% 기준"}
          </span>
        </div>
        <div className="flex items-baseline gap-2 tabular-nums">
          <strong className="text-4xl font-semibold tracking-tight">
            {mode === "pie"
              ? focus
                ? new Intl.NumberFormat("ko-KR", {
                    style: "percent",
                    maximumFractionDigits: 1,
                  }).format(focus.data / shown)
                : shown + "건"
              : active === undefined
                ? "100%"
                : [100, 62, 38][active] + "%"}
          </strong>
          {mode === "pie" && focus && (
            <span className="text-sm text-muted-foreground">
              {focus.data}건
            </span>
          )}
        </div>
      </div>
      <Segment
        className="w-full max-w-80"
        type="single"
        aria-label="비교 방식"
        value={mode}
        onValueChange={(v) => {
          if (v === "pie" || v === "radial") setMode(v)
        }}
      >
        <SegmentItem value="pie">이용 비중</SegmentItem>
        <SegmentItem value="radial">목표 달성률</SegmentItem>
      </Segment>
      <div
        hidden={mode !== "radial"}
        onPointerLeave={() => setRadialPreview(undefined)}
        onPointerMove={(event) => {
          const target = event.target
          if (!(target instanceof SVGCircleElement)) return
          const row = target.closest("g")
          const slots = event.currentTarget.querySelectorAll("svg g")
          const next = Array.from(slots).findIndex((item) => item === row)
          if (next >= 0 && next < data.length) setRadialPreview(next)
        }}
        className="has-[[aria-current=true]]:[--chart-offset:1.2cqw] has-[[aria-current=true]]:[--chart-selection:var(--radial-label)]"
        style={
          {
            "--radial-label": JSON.stringify(data[radial ?? -1]?.label),
          } as CSSProperties
        }
      >
        <RadialChart
          tooltip={ChartValues}
          className={
            chartValueSpace +
            (radial === undefined ? "" : " " + chartSelectionSpace)
          }
          data={data.map((item, i) => ({ ...item, data: [100, 62, 38][i] }))}
          series={[{ key: "data", label: "달성률" }]}
          selectedSlice={radialPreview ?? radial}
          onSliceSelect={setRadial}
          title="기능별 목표 달성률"
          unit="%"
        />
      </div>
      <div hidden={mode !== "pie"} onPointerLeave={() => setHover(undefined)}>
        <div className="grid gap-3 @min-[25rem]:grid-cols-[minmax(0,1fr)_9.5rem] @min-[25rem]:items-center">
          {/* The chart assigns colors by position. Keep each category's original color. */}
          <div
            onPointerMove={(event) => {
              const target = event.target
              if (!(target instanceof SVGPathElement)) return
              const index = Array.from(
                event.currentTarget.querySelectorAll("svg path[stroke]")
              ).indexOf(target)
              if (index >= 0) setHover(visible[index]?.label)
            }}
            onPointerLeave={() => setHover(undefined)}
            style={
              {
                "--chart-selection": JSON.stringify(selected),
                "--chart-offset": selected ? "1.8cqw" : undefined,
                "--ui-chart-primary": visible[0]?.color,
                "--ui-chart-secondary": visible[1]?.color,
                "--ui-chart-warm": visible[2]?.color,
              } as CSSProperties
            }
          >
            <PieChart
              tooltip={ChartValues}
              key={visible.map(({ label }) => label).join(",")}
              className={
                "border-0 bg-transparent p-0 @max-[15rem]:[&_figcaption]:min-h-8 @max-[15rem]:[&_figcaption]:text-balance " +
                chartValueSpace +
                (selected ? " " + chartSelectionSpace : "")
              }
              data={visible}
              innerRadius={46}
              series={series}
              title={title}
              unit="건"
              selectedSlice={
                hover
                  ? visible.findIndex((item) => item.label === hover)
                  : current < 0
                    ? undefined
                    : current
              }
              onSliceSelect={(index) => {
                setHover(undefined)
                select(visible[index].label)
              }}
              showLegend={false}
            />
          </div>
          <div className="flex flex-wrap gap-1 text-xs text-muted-foreground @min-[25rem]:grid">
            {data.map(({ label, data: amount, color }, index) => {
              const enabled = !hidden.includes(label)
              const Visibility = enabled ? Eye : EyeOff
              const amountId = id + "-" + index
              return (
                <div
                  key={label}
                  className="flex min-w-0 flex-[1_1_4.25rem] items-center rounded-xl has-[[aria-current]]:bg-muted"
                >
                  <button
                    type="button"
                    aria-label={label + " 선택"}
                    aria-describedby={amountId}
                    aria-current={selected === label || undefined}
                    disabled={!enabled}
                    className="grid min-h-11 grow grid-cols-[auto_auto] place-content-center items-center gap-x-0.5 rounded-lg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=true]:font-semibold"
                    onPointerEnter={() => {
                      if (enabled) setHover(label)
                    }}
                    onPointerLeave={() => setHover(undefined)}
                    onClick={() => {
                      setHover(undefined)
                      select(label)
                    }}
                  >
                    <span
                      aria-hidden
                      data-slot="chart-key"
                      className="size-2 rounded-[3px]"
                      style={{ background: color }}
                    />
                    <span className={enabled ? undefined : "line-through"}>
                      {label}
                    </span>
                    <span
                      id={amountId}
                      className="col-span-2 font-medium text-foreground tabular-nums"
                    >
                      {amount}건
                      {enabled &&
                        " · " +
                          new Intl.NumberFormat("ko-KR", {
                            style: "percent",
                            maximumFractionDigits: 1,
                          }).format(amount / shown)}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={label + " 표시"}
                    aria-pressed={enabled}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:min-h-10"
                    onClick={() => toggle(label)}
                  >
                    <Visibility aria-hidden className="size-3.5" />
                    <span className="sr-only">
                      {enabled ? "숨기기" : "표시"}
                    </span>
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
