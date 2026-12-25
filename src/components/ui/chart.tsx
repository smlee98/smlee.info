"use client"

import { useId, useState, type ComponentType } from "react"

import { cn } from "@/lib/utils"

export type ChartDatum = {
  label: string
  [key: string]: string | number | null
}
export type ChartSeries = {
  key: string
  label: string
  color?: string
  kind?: "line" | "bar" | "area"
}
export type ChartTooltipProps = {
  label: string
  items: { label: string; value: string; color: string }[]
}
type ChartProps = {
  data: readonly ChartDatum[]
  series: readonly ChartSeries[]
  title: string
  unit?: string
  locale?: string
  defaultActive?: number
  className?: string
  tooltip?: ComponentType<ChartTooltipProps>
  showLegend?: boolean
  /** Cartesian plot width in SVG units, including axes. Defaults to 292. */
  plotWidth?: number
  stacked?: boolean
  /** Upper bound for a radar scale, expanded if a value exceeds it. */
  radarMax?: number
  innerRadius?: number
  interactiveLegend?: boolean
  loading?: boolean
  error?: string
}
type Mode = "area" | "bar" | "line" | "composed" | "pie" | "radar" | "radial"

export const chartColors = [
  "var(--ui-solid,var(--ui-action,#2563eb))",
  "#0d9f89",
  "#ee901e",
  "#8c63e8",
  "#db5677",
]
export function chartNumber(value: ChartDatum[string] | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}
const point = (cx: number, cy: number, r: number, t: number) => [
  cx + Math.sin(t) * r,
  cy - Math.cos(t) * r,
]
const tau = Math.PI * 2
function arc(cx: number, cy: number, r: number, start: number, end: number) {
  const a = point(cx, cy, r, start),
    z = point(cx, cy, r, end)
  return `M${a.join(" ")} A${r} ${r} 0 ${end - start > Math.PI ? 1 : 0} 1 ${z.join(" ")}`
}
export function ChartTooltip({ label, items }: ChartTooltipProps) {
  return (
    <div className="grid min-w-24 gap-1 rounded-xl border bg-popover/95 px-2.5 py-1.5 shadow-lg">
      <strong className="text-[11px] font-semibold">{label}</strong>
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-[11px]">
          <span
            className="size-1.5 rounded-full"
            style={{ background: item.color }}
          />
          {item.label}
          <span className="ms-auto font-semibold tabular-nums">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}

type SliceSelection = {
  /** Index in the original data (before legend filtering). */
  selectedSlice?: number
  onSliceSelect?: (index: number) => void
}

function Chart({
  data: originalData,
  series: originalSeries,
  title,
  unit = "",
  locale = "ko-KR",
  defaultActive,
  className,
  tooltip: Tooltip = ChartTooltip,
  showLegend = true,
  plotWidth = 292,
  stacked = false,
  radarMax = 0,
  innerRadius = 40,
  interactiveLegend = true,
  loading = false,
  error,
  mode,
  selectedSlice,
  onSliceSelect,
}: ChartProps & SliceSelection & { mode: Mode }) {
  const titleId = useId()
  const [current, setActive] = useState<number | undefined>(defaultActive)
  const [hidden, setHidden] = useState<string[]>([])
  const circular = mode === "pie" || mode === "radial"
  const data = circular
    ? originalData.filter((_, i) => !hidden.includes(String(i)))
    : originalData
  const series = circular
    ? originalSeries.slice(0, 1)
    : originalSeries.filter((item) => !hidden.includes(item.key))
  const active =
    current !== undefined && current < data.length ? current : undefined
  const colorOf = (item: ChartSeries) =>
    item.color ?? chartColors[originalSeries.indexOf(item) % chartColors.length]
  const seriesColor = (i: number) => colorOf(series[i])
  const raw = (i: number, j: number) => chartNumber(data[i]?.[series[j].key])
  const hasValues = data.some((_, i) =>
    series.some((_, j) => raw(i, j) !== null)
  )
  const selected = active === undefined ? undefined : data[active]
  const polar = mode === "pie" || mode === "radial" || mode === "radar"
  const colorAt = (i: number) =>
    chartColors[originalData.indexOf(data[i]) % chartColors.length]
  const positive = (i: number) => Math.max(0, raw(i, 0) ?? 0)
  const maxBands = stacked
    ? data.map((_, i) =>
        series.reduce((sum, s, j) => sum + Math.max(0, raw(i, j) ?? 0), 0)
      )
    : data.flatMap((_, i) => series.map((s, j) => raw(i, j) ?? 0))
  const minBands = stacked
    ? data.map((_, i) =>
        series.reduce((sum, s, j) => sum + Math.min(0, raw(i, j) ?? 0), 0)
      )
    : maxBands
  const min = minBands.reduce((min, v) => Math.min(min, v), 0),
    max = maxBands.reduce((max, v) => Math.max(max, v), 0)
  const step = Math.max(
    1,
    Math.pow(10, Math.floor(Math.log10(Math.max(1, max - min) / 4)))
  )
  const ceil = Math.ceil(max / step) * step || step,
    floor = Math.floor(min / step) * step
  const y = (value: number) => 133 - ((value - floor) / (ceil - floor)) * 105
  const viewWidth =
    !polar && Number.isFinite(plotWidth) ? Math.max(216, plotWidth) : 292
  const width = viewWidth - 54
  const band = width / Math.max(data.length, 1)
  const maxTicks = viewWidth < 240 ? 4 : 7
  const x = (i: number) => 39 + band * (i + 0.5)
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const style = (j: number) => seriesColor(j)
  const radarScale =
    Math.max(max, Number.isFinite(radarMax) ? radarMax : 0) || 1
  const dashed = (item: ChartSeries) =>
    !circular &&
    mode !== "bar" &&
    mode !== "composed" &&
    originalSeries.indexOf(item) % 2 === 1
  const layer = (index: number, j: number) => {
    const value = raw(index, j)
    const prior =
      !stacked || value === null
        ? 0
        : series.slice(0, j).reduce((n, _, k) => {
            const sample = raw(index, k) ?? 0
            return n + (Math.sign(sample) === Math.sign(value) ? sample : 0)
          }, 0)
    return value === null ? null : { base: prior, end: prior + value }
  }
  function cartesian() {
    return (
      <>
        {Array.from(
          { length: 5 },
          (_, i) => floor + ((ceil - floor) * i) / 4
        ).map((t) => (
          <g key={t}>
            <line
              x1={39}
              x2={39 + width}
              y1={y(t)}
              y2={y(t)}
              className="stroke-border"
              strokeDasharray={t === 0 ? undefined : "2 4"}
            />
            <text
              x={32}
              y={y(t) + 3}
              textAnchor="end"
              className="fill-muted-foreground text-[9px] tabular-nums"
            >
              {number.format(t)}
            </text>
          </g>
        ))}
        {mode === "bar" && active !== undefined && (
          <rect
            x={x(active) - band / 2}
            y={28}
            width={band}
            height={105}
            rx={3}
            className="fill-muted/65"
          />
        )}
        {series.map((item, j) => {
          const kind =
            mode === "composed"
              ? (item.kind ?? (j === 0 ? "bar" : "line"))
              : mode
          if (kind === "bar") {
            const w = Math.max(
              1,
              Math.min(22, (band * 0.66) / (stacked ? 1 : series.length))
            )
            return (
              <g key={item.key}>
                {data.map((_, i) => {
                  const v = layer(i, j)
                  if (!v) return null
                  const bx = x(i) + (stacked ? -0.5 : j - series.length / 2) * w
                  return (
                    <rect
                      key={i}
                      x={bx}
                      y={Math.min(y(v.base), y(v.end))}
                      width={Math.max(1, w - 2)}
                      height={Math.abs(y(v.end) - y(v.base))}
                      rx={2.5}
                      fill={style(j)}
                      opacity={active === undefined || active === i ? 1 : 0.72}
                    />
                  )
                })}
              </g>
            )
          }
          const runs: number[][] = []
          let run: number[] = []
          data.forEach((_, i) => {
            if (layer(i, j)) run.push(i)
            else if (run.length) {
              runs.push(run)
              run = []
            }
          })
          if (run.length) runs.push(run)
          return (
            <g key={item.key}>
              {runs.map((indices) => {
                const path =
                  "M" +
                  indices
                    .map((i) => [x(i), y(layer(i, j)!.end)].join(" "))
                    .join(" L")
                return (
                  <g key={indices[0]}>
                    {kind === "area" && (
                      <path
                        d={
                          path +
                          " L" +
                          [...indices]
                            .reverse()
                            .map((i) => [x(i), y(layer(i, j)!.base)].join(" "))
                            .join(" L") +
                          " Z"
                        }
                        fill={style(j)}
                        fillOpacity={0.16}
                      />
                    )}
                    <path
                      d={path}
                      fill="none"
                      stroke={style(j)}
                      strokeDasharray={dashed(item) ? "5 3" : undefined}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {indices
                      .filter((i) => i === active || indices.length === 1)
                      .map((i) => (
                        <circle
                          key={i}
                          cx={x(i)}
                          cy={y(layer(i, j)!.end)}
                          r={3.5}
                          stroke="currentColor"
                          className="text-card"
                          strokeWidth={1.5}
                          fill={style(j)}
                        />
                      ))}
                  </g>
                )
              })}
            </g>
          )
        })}
        {active !== undefined && (
          <line
            x1={x(active)}
            x2={x(active)}
            y1={28}
            y2={133}
            strokeDasharray="3 3"
            className="stroke-muted-foreground/40"
          />
        )}
        {data.map((row, i) => (
          <g key={i}>
            {((viewWidth >= 240 && data.length < 9) ||
              i % Math.ceil(data.length / maxTicks) === 0) && (
              <text
                x={x(i)}
                y={151}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px]"
              >
                {row.label}
              </text>
            )}
            <rect
              x={x(i) - band / 2}
              y={25}
              width={band}
              height={115}
              fill="transparent"
              onPointerMove={() => setActive(i)}
              onClick={() => setActive(i)}
            />
          </g>
        ))}
      </>
    )
  }
  function pie() {
    const total = data.reduce((sum, row, i) => sum + positive(i), 0)
    const inner = Math.max(
      0,
      Math.min(59, Number.isFinite(innerRadius) ? innerRadius : 40)
    )
    const outer = 66
    const highlight =
      active ??
      (selectedSlice === undefined
        ? undefined
        : data.indexOf(originalData[selectedSlice]))
    let angle = 0
    return (
      <>
        <circle
          cx={146}
          cy={84}
          r={(outer + inner) / 2}
          className="stroke-muted"
          fill="none"
          strokeWidth={outer - inner}
        />
        {data.map((row, i) => {
          const fraction = total > 0 ? positive(i) / total : 0
          const start = angle
          angle += fraction * tau
          if (!fraction) return null
          const end = Math.min(start + tau - 0.000001, angle)
          return (
            <path
              key={i}
              d={
                inner === 0
                  ? arc(146, 84, outer, start, end) + " L146 84 Z"
                  : arc(146, 84, (outer + inner) / 2, start, end)
              }
              stroke={inner === 0 ? undefined : colorAt(i)}
              opacity={
                highlight === undefined || highlight < 0 || highlight === i
                  ? 1
                  : 0.65
              }
              className={
                onSliceSelect
                  ? "cursor-pointer motion-safe:transition-opacity"
                  : undefined
              }
              strokeWidth={outer - inner}
              fill={inner === 0 ? colorAt(i) : "none"}
              onPointerMove={() => setActive(i)}
              onClick={() => {
                setActive(i)
                onSliceSelect?.(originalData.indexOf(row))
              }}
            />
          )
        })}
        {inner >= 24 && (
          <text
            x={146}
            y={89}
            textAnchor="middle"
            className="fill-foreground text-sm font-semibold"
          >
            {number.format(total)}
            {unit}
          </text>
        )}
      </>
    )
  }
  function radial() {
    const maximum = Math.max(100, max)
    return (
      <>
        {data.map((row, i) => {
          const r = 62 - i * (48 / Math.max(1, data.length))
          return (
            <g
              key={i}
              onPointerMove={() => setActive(i)}
              onClick={() => setActive(i)}
            >
              <circle
                cx={146}
                cy={84}
                r={r}
                className="stroke-muted"
                fill="none"
                strokeWidth={Math.min(8, 38 / data.length)}
              />
              {!!positive(i) && (
                <path
                  d={arc(
                    146,
                    84,
                    r,
                    0,
                    Math.min(tau - 0.0001, (tau * positive(i)) / maximum)
                  )}
                  stroke={colorAt(i)}
                  opacity={active === undefined || active === i ? 1 : 0.65}
                  strokeWidth={Math.min(8, 38 / data.length)}
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </g>
          )
        })}
        <text
          x={146}
          y={89}
          textAnchor="middle"
          className="fill-foreground text-[11px] font-semibold"
        >
          {active === undefined
            ? series[0].label
            : number.format(positive(active)) + unit}
        </text>
      </>
    )
  }
  function radar() {
    const pts = (r: number) =>
      data
        .map((_, i) => point(146, 85, r, (i * tau) / data.length).join(" "))
        .join(" ")
    return (
      <>
        {[16, 32, 48, 64].map((r) => (
          <polygon
            key={r}
            points={pts(r)}
            fill="none"
            className="stroke-border"
          />
        ))}
        {series.map((s, j) => (
          <polygon
            key={s.key}
            points={data
              .map((_, i) =>
                point(
                  146,
                  85,
                  (64 * Math.max(0, raw(i, j) ?? 0)) / radarScale,
                  (i * tau) / data.length
                ).join(" ")
              )
              .join(" ")}
            fill={style(j)}
            fillOpacity={0.15}
            stroke={style(j)}
            strokeDasharray={dashed(s) ? "5 3" : undefined}
            strokeWidth={1.5}
          />
        ))}
        {data.map((row, i) => {
          const xy = point(146, 85, 64, (i * tau) / data.length),
            label = point(146, 85, 76, (i * tau) / data.length)
          return (
            <g key={i}>
              <line
                x1={146}
                y1={85}
                x2={xy[0]}
                y2={xy[1]}
                className="stroke-border"
              />
              <text
                x={label[0]}
                y={label[1] + 3}
                textAnchor="middle"
                className="fill-muted-foreground text-[9px]"
              >
                {row.label}
              </text>
              <line
                x1={146}
                y1={85}
                x2={xy[0]}
                y2={xy[1]}
                stroke="transparent"
                strokeWidth={22}
                onPointerMove={() => setActive(i)}
                onClick={() => setActive(i)}
              />
              {active === i &&
                series.map((s, j) => {
                  const pt = point(
                    146,
                    85,
                    (64 * Math.max(0, raw(i, j) ?? 0)) / radarScale,
                    (i * tau) / data.length
                  )
                  return (
                    <circle
                      key={s.key}
                      cx={pt[0]}
                      cy={pt[1]}
                      r={3}
                      fill={style(j)}
                    />
                  )
                })}
            </g>
          )
        })}
      </>
    )
  }
  return (
    <figure
      className={cn(
        "grid w-full max-w-[30rem] min-w-0 gap-1.5 rounded-2xl border bg-card p-2.5",
        className
      )}
    >
      <figcaption className="px-1 text-xs font-semibold">
        <span id={titleId}>{title}</span>
        {!polar && unit && (
          <span className="ms-2 font-normal text-muted-foreground">
            단위: {unit}
          </span>
        )}
      </figcaption>
      {error || loading ? (
        <p
          role={error ? "alert" : "status"}
          className="min-h-32 p-5 text-xs text-muted-foreground"
        >
          {error || "데이터를 불러오고 있어요."}
        </p>
      ) : hasValues ? (
        <div
          role="group"
          aria-labelledby={titleId}
          aria-describedby={titleId + "-keys"}
          tabIndex={0}
          onPointerLeave={() => setActive(undefined)}
          onBlur={() => setActive(undefined)}
          onKeyDown={(e) => {
            if (
              onSliceSelect &&
              selected &&
              (e.key === "Enter" || e.key === " ")
            ) {
              e.preventDefault()
              onSliceSelect(originalData.indexOf(selected))
              return
            }
            if (
              !["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(
                e.key
              )
            )
              return
            e.preventDefault()
            setActive((i) =>
              e.key === "Escape"
                ? undefined
                : e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? data.length - 1
                    : e.key === "ArrowRight"
                      ? ((i ?? -1) + 1) % data.length
                      : ((i ?? 0) - 1 + data.length) % data.length
            )
          }}
          className="relative min-w-0 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-[var(--ui-focus,var(--ring))]"
        >
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${viewWidth} 160`}
            className="block w-full"
          >
            {mode === "pie"
              ? pie()
              : mode === "radial"
                ? radial()
                : mode === "radar"
                  ? radar()
                  : cartesian()}
          </svg>
          {selected && (
            <div
              role="status"
              className={cn(
                "pointer-events-none absolute top-1 z-10",
                !polar &&
                  active !== undefined &&
                  active >= (data.length - 1) / 2
                  ? "start-1"
                  : "end-1"
              )}
            >
              <Tooltip
                label={selected.label}
                items={series.map((s, j) => ({
                  label: s.label,
                  value:
                    raw(active!, j) === null
                      ? "값 없음"
                      : number.format(raw(active!, j)!) + unit,
                  color:
                    mode === "pie" || mode === "radial"
                      ? colorAt(active!)
                      : style(j),
                }))}
              />
            </div>
          )}
        </div>
      ) : (
        <p className="p-3 text-xs text-muted-foreground">
          표시할 데이터가 없어요.
        </p>
      )}
      {showLegend && (
        <div className="flex flex-wrap gap-2 px-1 text-[10px] text-muted-foreground">
          {(circular
            ? originalData.map(({ label }, i) => ({
                key: String(i),
                label,
                color: chartColors[i % chartColors.length],
                dashed: false,
              }))
            : originalSeries.map((s) => ({
                key: s.key,
                label: s.label,
                color: colorOf(s),
                dashed: dashed(s),
              }))
          ).map((item) => {
            const visible = !hidden.includes(item.key)
            const content = (
              <>
                <span
                  aria-hidden="true"
                  className={cn(
                    item.dashed
                      ? "w-4 border-t-2 border-dashed"
                      : "size-2 rounded-[3px]"
                  )}
                  style={
                    item.dashed
                      ? { borderColor: item.color }
                      : { background: item.color }
                  }
                />
                <span
                  className={cn(
                    "max-w-36 truncate",
                    !visible && "line-through"
                  )}
                >
                  {item.label}
                </span>
              </>
            )
            return interactiveLegend ? (
              <button
                key={item.key}
                type="button"
                aria-label={item.label + " 표시"}
                aria-pressed={visible}
                className="inline-flex items-center gap-1.5 rounded-md px-1 py-0.5 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
                onClick={() => {
                  setHidden((before) =>
                    before.includes(item.key)
                      ? before.filter((key) => key !== item.key)
                      : [...before, item.key]
                  )
                  setActive(undefined)
                }}
              >
                {content}
              </button>
            ) : (
              <span key={item.key} className="inline-flex items-center gap-1.5">
                {content}
              </span>
            )
          })}
        </div>
      )}
      <div className="sr-only">
        <p id={titleId + "-keys"}>
          왼쪽·오른쪽 화살표로 값을 확인하고 Escape로 닫으세요.
          {onSliceSelect && " Enter로 현재 항목을 선택하세요."}
        </p>
        <table>
          <caption>{title} 데이터</caption>
          <thead>
            <tr>
              <th scope="col">항목</th>
              {series.map((s) => (
                <th key={s.key} scope="col">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((d, i) => (
              <tr key={i}>
                <th scope="row">{d.label}</th>
                {series.map((s, j) => (
                  <td key={s.key}>
                    {raw(i, j) === null
                      ? "값 없음"
                      : number.format(raw(i, j)!) + unit}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  )
}
export function AreaChart(props: ChartProps) {
  return <Chart {...props} mode="area" />
}
export function BarChart(props: ChartProps) {
  return <Chart {...props} mode="bar" />
}
export function ComposedChart(props: ChartProps) {
  return <Chart {...props} mode="composed" />
}
export function LineChart(props: ChartProps) {
  return <Chart {...props} mode="line" />
}
export function PieChart(props: ChartProps & SliceSelection) {
  return <Chart {...props} mode="pie" />
}
export function RadarChart(props: ChartProps) {
  return <Chart {...props} mode="radar" />
}
export function RadialChart(props: ChartProps) {
  return <Chart {...props} mode="radial" />
}
