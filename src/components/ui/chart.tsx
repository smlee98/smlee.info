"use client"

import { useId, useRef, useState, type ComponentType } from "react"
import { Eye, EyeOff } from "lucide-react"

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
  /** Optional series context, separate from the legend toggle and tooltip. */
  legendNote?: string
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
  /** Abbreviate axis labels without changing the values read in the table and tooltip. */
  formatAxisLabel?: (label: string) => string
  /** A confirmed point is independent of the transient pointer/keyboard cursor. */
  selectedPoint?: number
  onPointSelect?: (index: number) => void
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
  "var(--ui-chart-primary,var(--ui-solid,var(--ui-action,#2563eb)))",
  "var(--ui-chart-secondary,#0d927f)",
  "var(--ui-chart-warm,#ce750c)",
  "var(--ui-chart-fourth,#8c63e8)",
  "#db5677",
]
export function chartNumber(value: ChartDatum[string] | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

/** Choose the interval first. Rounding five interpolated labels can repeat counts. */
export function chartTicks(min: number, max: number, unit = "") {
  const low = Math.min(0, chartNumber(min) ?? 0)
  const high = Math.max(0, chartNumber(max) ?? 0)
  if (low === high) return [0, 1]
  const target = (high - low) / 4
  if (!Number.isFinite(target) || target === 0) {
    return [...new Set([low, 0, high])]
  }
  const magnitude = 10 ** Math.floor(Math.log10(target)) || Number.MIN_VALUE
  const interval = [1, 2, 2.5, 5, 10].find((n) => n * magnitude >= target) ?? 10
  const step = /^(명|건|회|개|원|장|개소)$/.test(unit)
    ? Math.ceil(interval * magnitude)
    : interval * magnitude
  const first = Math.floor(low / step)
  const last = Math.ceil(high / step)
  return Array.from({ length: last - first + 1 }, (_, i) =>
    Number(((first + i) * step).toPrecision(14))
  )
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
    <div className="grid min-w-28 gap-1.5 rounded-xl border bg-popover/95 px-3 py-2 text-popover-foreground shadow-md">
      <strong className="text-xs font-semibold wrap-anywhere">{label}</strong>
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center gap-1.5 text-xs wrap-anywhere"
        >
          <span
            data-slot="chart-key"
            className="size-1.5 rounded-full"
            style={{ background: item.color }}
          />
          {item.label}
          <span className="ms-auto min-w-12 text-end font-semibold tabular-nums">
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

// Two lines keep long labels inside a narrow plot. The tooltip and table
// retain the original, unabridged label including any hidden characters.
function tickLines(label: string, space: number) {
  const size = Math.max(
    2,
    Math.floor(space / (/^[\d./–-]+$/.test(label) ? 5.6 : 9))
  )
  const letters = Array.from(label.normalize())
  if (letters.length <= size) return [label]
  const middle = Math.ceil(letters.length / 2)
  const spaceAt = letters.findIndex(
    (letter, i) =>
      letter === " " &&
      i <= size &&
      letters.length - i - 1 <= size &&
      Math.abs(i - middle) <= 2
  )
  const split = spaceAt > 0 ? spaceAt + 1 : Math.min(size, middle)
  const rest = letters.slice(split)
  return [
    letters.slice(0, split).join("").trim(),
    rest.length > size
      ? rest.slice(0, size - 1).join("") + "…"
      : rest.join("").trim(),
  ]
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
  formatAxisLabel,
  selectedPoint,
  onPointSelect,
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
  const dismissedPoint = useRef<number | undefined>(undefined)
  const [current, setActive] = useState<number | undefined>(defaultActive)
  const [hidden, setHidden] = useState<string[]>([])
  const circular = mode === "pie" || mode === "radial"
  const data = circular
    ? originalData.filter((_, i) => !hidden.includes(String(i)))
    : originalData
  const series = circular
    ? originalSeries.slice(0, 1)
    : originalSeries.filter((item) => !hidden.includes(item.key))
  const active = current !== undefined && data[current] ? current : undefined
  const chosenSlice =
    selectedSlice === undefined ? -1 : data.indexOf(originalData[selectedSlice])
  // Pointer and keyboard exploration drive the tooltip, not a committed summary.
  const highlightedSlice = chosenSlice < 0 ? active : chosenSlice
  const marked =
    active ??
    (selectedPoint !== undefined && data[selectedPoint]
      ? selectedPoint
      : undefined)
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
  const ticks = chartTicks(min, max, unit)
  const floor = ticks[0],
    ceil = ticks[ticks.length - 1]
  const y = (value: number) => 133 - ((value - floor) / (ceil - floor)) * 105
  const viewWidth =
    !polar && Number.isFinite(plotWidth) ? Math.max(216, plotWidth) : 292
  const number = new Intl.NumberFormat(locale, { maximumSignificantDigits: 12 })
  const axis = new Intl.NumberFormat(locale, {
    notation:
      Math.max(Math.abs(floor), ceil) >= 100000 ? "compact" : "standard",
    maximumSignificantDigits: 4,
  })
  const labels = ticks.map((value) => axis.format(value))
  const inset = Math.min(
    viewWidth * 0.34,
    Math.max(39, ...labels.map((s) => s.length * 5.4 + 10))
  )
  const width = viewWidth - inset - 15
  const band = width / Math.max(data.length, 1)
  const maxTicks = Math.max(2, Math.floor(width / 33))
  const tickStep = Math.max(1, Math.ceil((data.length - 1) / (maxTicks - 1)))
  const x = (i: number) => inset + band * (i + 0.5)
  const kindOf = (item: ChartSeries) =>
    mode === "composed"
      ? (item.kind ?? (originalSeries.indexOf(item) === 0 ? "bar" : "line"))
      : mode
  const bars = series.filter((item) => kindOf(item) === "bar")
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
    // Paint in layers without reordering the series in the table, tooltip or stack.
    const layers = series.map((item, j) => ({ item, j, kind: kindOf(item) }))
    if (mode === "composed")
      layers.sort((a, b) => Number(b.kind === "bar") - Number(a.kind === "bar"))
    return (
      <>
        {ticks.map((t, i) => (
          <g key={t}>
            <line
              x1={inset}
              x2={inset + width}
              y1={y(t)}
              y2={y(t)}
              className={
                t === 0 && floor < 0
                  ? "stroke-muted-foreground/65"
                  : "stroke-border"
              }
              strokeDasharray={t === 0 ? undefined : "2 4"}
            />
            <text
              x={inset - 7}
              y={y(t) + 3}
              textAnchor="end"
              className="fill-muted-foreground text-[9px] tabular-nums"
            >
              {labels[i]}
            </text>
          </g>
        ))}
        {mode === "bar" && marked !== undefined && (
          <rect
            x={x(marked) - band / 2}
            y={28}
            width={band}
            height={105}
            rx={3}
            className="fill-muted/65"
          />
        )}
        {marked !== undefined && (
          <line
            x1={x(marked)}
            x2={x(marked)}
            y1={28}
            y2={133}
            strokeDasharray="3 3"
            className="stroke-muted-foreground/50"
          />
        )}
        {layers.map(({ item, j, kind }) => {
          if (kind === "bar") {
            const w = Math.max(
              1,
              Math.min(22, (band * 0.66) / (stacked ? 1 : bars.length))
            )
            const offset = stacked ? -0.5 : bars.indexOf(item) - bars.length / 2
            return (
              <g key={item.key}>
                {data.map((_, i) => {
                  const v = layer(i, j)
                  if (!v) return null
                  const bx = x(i) + offset * w
                  const zero = v.end === v.base
                  return (
                    <rect
                      key={i}
                      x={bx + Math.min(1, (w - 1) / 2)}
                      y={zero ? y(v.base) - 1 : Math.min(y(v.base), y(v.end))}
                      width={Math.max(1, w - 2)}
                      height={zero ? 2 : Math.abs(y(v.end) - y(v.base))}
                      rx={2.5}
                      fill={seriesColor(j)}
                      opacity={marked === undefined || marked === i ? 1 : 0.72}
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
              {kind === "area" && (
                <defs>
                  <linearGradient
                    id={titleId + "-fill-" + j}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop stopColor={seriesColor(j)} stopOpacity={0.23} />
                    <stop
                      offset="1"
                      stopColor={seriesColor(j)}
                      stopOpacity={0.025}
                    />
                  </linearGradient>
                </defs>
              )}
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
                        fill={"url(#" + titleId + "-fill-" + j + ")"}
                      />
                    )}
                    {kind === "line" && bars.length > 0 && (
                      <path
                        className="stroke-card"
                        d={path}
                        fill="none"
                        strokeWidth={4.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    )}
                    <path
                      d={path}
                      fill="none"
                      stroke={seriesColor(j)}
                      strokeDasharray={dashed(item) ? "5 3" : undefined}
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {indices
                      .filter((i) => i === marked || indices.length === 1)
                      .map((i) => (
                        <circle
                          key={i}
                          cx={x(i)}
                          cy={y(layer(i, j)!.end)}
                          r={3.5}
                          stroke="currentColor"
                          className="text-card"
                          strokeWidth={1.5}
                          fill={seriesColor(j)}
                        />
                      ))}
                  </g>
                )
              })}
            </g>
          )
        })}
        {data.map((row, i) => {
          const label = formatAxisLabel?.(row.label) ?? row.label
          const lines = tickLines(label, band * tickStep - 4)
          const last = i === data.length - 1
          return (
            <g key={i}>
              {(last || (i % tickStep === 0 && i + tickStep < data.length)) && (
                <text
                  x={x(i)}
                  y={lines.length > 1 ? 146 : 151}
                  textAnchor="middle"
                  className="fill-muted-foreground text-[10px] tabular-nums"
                >
                  {lines.length === 1
                    ? lines[0]
                    : lines.map((line, n) => (
                        <tspan key={n} x={x(i)} dy={n ? 11 : 0}>
                          {line}
                        </tspan>
                      ))}
                </text>
              )}
              <rect
                x={x(i) - band / 2}
                y={25}
                width={band}
                height={115}
                fill="transparent"
                className={onPointSelect ? "cursor-pointer" : undefined}
                onPointerMove={(e) => {
                  if (e.pointerType !== "touch") setActive(i)
                }}
                onClick={() => {
                  setActive(i)
                  onPointSelect?.(i)
                }}
              />
            </g>
          )
        })}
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
    const highlight = highlightedSlice
    const part =
      highlight === undefined || raw(highlight, 0) === null
        ? undefined
        : positive(highlight)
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
            y={part === undefined ? 89 : 82}
            textAnchor="middle"
            className="fill-foreground text-sm font-semibold"
          >
            {number.format(part ?? total)}
            {unit}
            {part !== undefined && total > 0 && (
              <tspan
                x={146}
                dy={16}
                className="fill-muted-foreground text-[11px] font-medium"
              >
                {new Intl.NumberFormat(locale, {
                  style: "percent",
                  maximumFractionDigits: 1,
                }).format(part / total)}
              </tspan>
            )}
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
              onClick={() => {
                setActive(i)
                onSliceSelect?.(originalData.indexOf(row))
              }}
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
                <circle
                  cx={146}
                  cy={84}
                  r={r}
                  transform="rotate(-90 146 84)"
                  pathLength={maximum}
                  strokeDasharray={
                    positive(i) === maximum
                      ? undefined
                      : positive(i) + " " + maximum
                  }
                  stroke={colorAt(i)}
                  opacity={
                    highlightedSlice === undefined || highlightedSlice === i
                      ? 1
                      : 0.55
                  }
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
          {highlightedSlice === undefined
            ? series[0].label
            : number.format(positive(highlightedSlice)) + unit}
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
            fill={seriesColor(j)}
            fillOpacity={0.09}
            stroke={seriesColor(j)}
            strokeDasharray={dashed(s) ? "5 3" : undefined}
            strokeWidth={1.5}
          />
        ))}
        {data.map((row, i) => {
          const xy = point(146, 85, 64, (i * tau) / data.length),
            label = point(146, 85, 76, (i * tau) / data.length)
          const anchor =
            label[0] < 110 ? "end" : label[0] > 182 ? "start" : "middle"
          const room =
            anchor === "middle" ? 108 : Math.min(label[0], 292 - label[0]) - 5
          const lines = tickLines(row.label, room)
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
                y={Math.max(
                  10,
                  Math.min(
                    155 - 10 * (lines.length - 1),
                    label[1] + 3 - (lines.length - 1) * 5
                  )
                )}
                textAnchor={anchor}
                className="fill-muted-foreground text-[10px]"
              >
                {lines.map((line, n) => (
                  <tspan key={n} x={label[0]} dy={n ? 11 : 0}>
                    {line}
                  </tspan>
                ))}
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
                      fill={seriesColor(j)}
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
      data-slot="chart"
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
          onBlur={() => {
            dismissedPoint.current = undefined
            setActive(undefined)
          }}
          onKeyDown={(e) => {
            if (
              (onSliceSelect || onPointSelect) &&
              (selected || marked !== undefined) &&
              (e.key === "Enter" || e.key === " ")
            ) {
              e.preventDefault()
              if (selected) onSliceSelect?.(originalData.indexOf(selected))
              if (marked !== undefined) onPointSelect?.(marked)
              return
            }
            if (
              !["ArrowLeft", "ArrowRight", "Home", "End", "Escape"].includes(
                e.key
              )
            )
              return
            e.preventDefault()
            if (e.key === "Escape") {
              if (active !== undefined) {
                // A first Escape dismisses the value, not the surrounding dialog.
                e.stopPropagation()
                dismissedPoint.current = active
                setActive(undefined)
              }
              return
            }
            const last =
              active ??
              dismissedPoint.current ??
              (chosenSlice >= 0 ? chosenSlice : marked)
            dismissedPoint.current = undefined
            setActive(
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? data.length - 1
                  : e.key === "ArrowRight"
                    ? ((last ?? -1) + 1) % data.length
                    : ((last ?? 0) - 1 + data.length) % data.length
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
              className="pointer-events-none absolute top-1 z-10 max-w-[calc(100%_-_0.5rem)]"
              style={
                !polar &&
                active !== undefined &&
                active >= (data.length - 1) / 2
                  ? { left: (inset / viewWidth) * 100 + "%" }
                  : { right: 4 }
              }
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
                      : seriesColor(j),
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
        <div
          className={cn(
            "flex flex-wrap items-center gap-y-1 text-xs text-muted-foreground",
            circular && onSliceSelect ? "gap-x-1" : "gap-x-2 px-1"
          )}
        >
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
          ).map((item, index) => {
            const visible = !hidden.includes(item.key)
            const selectable = interactiveLegend && circular && !!onSliceSelect
            const amount =
              selectable && originalSeries[0]
                ? chartNumber(originalData[index][originalSeries[0].key])
                : null
            const line =
              mode === "composed" && kindOf(originalSeries[index]) === "line"
            const Visibility = visible ? Eye : EyeOff
            const note =
              visible && !circular
                ? originalSeries[index]?.legendNote
                : undefined
            const detailId = titleId + "-legend-" + index
            const content = (
              <>
                <span
                  aria-hidden="true"
                  data-slot="chart-key"
                  className={cn(
                    item.dashed || line
                      ? line
                        ? "w-4 border-t-2"
                        : "w-4 border-t-2 border-dashed"
                      : "size-2 rounded-[3px]"
                  )}
                  style={
                    item.dashed || line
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
                  {mode === "composed" && unit && " (" + unit + ")"}
                </span>
                {note && (
                  <span
                    id={detailId}
                    className="font-normal text-muted-foreground"
                  >
                    · {note}
                  </span>
                )}
              </>
            )
            return interactiveLegend ? (
              <span
                key={item.key}
                className={cn(
                  "inline-flex items-center rounded-lg has-[[aria-current]]:bg-muted",
                  selectable && "min-w-0 flex-[1_1_4.25rem] justify-between"
                )}
              >
                {selectable && (
                  <button
                    type="button"
                    aria-label={item.label + " 선택"}
                    aria-describedby={detailId}
                    aria-current={
                      visible &&
                      chosenSlice >= 0 &&
                      originalData[index] === data[chosenSlice]
                        ? "true"
                        : undefined
                    }
                    disabled={!visible}
                    className="inline-grid min-h-10 min-w-0 grow grid-cols-[auto_auto] place-content-center items-center gap-x-0.5 rounded-lg px-px hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring aria-[current=true]:font-semibold aria-[current=true]:text-foreground pointer-coarse:min-h-10"
                    onClick={() => {
                      setActive(undefined)
                      onSliceSelect(index)
                    }}
                  >
                    {content}
                    <span
                      id={detailId}
                      className="col-span-2 block truncate text-center font-medium text-foreground tabular-nums"
                    >
                      {amount === null
                        ? "값 없음"
                        : number.format(amount) + unit}
                    </span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label={item.label + " 표시"}
                  aria-describedby={note ? detailId : undefined}
                  aria-pressed={visible}
                  className="inline-flex min-h-8 min-w-8 items-center justify-center gap-1.5 rounded-lg px-1 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none pointer-coarse:min-h-10"
                  onClick={() => {
                    setHidden((before) =>
                      before.includes(item.key)
                        ? before.filter((key) => key !== item.key)
                        : [...before, item.key]
                    )
                    setActive(undefined)
                  }}
                >
                  {selectable ? (
                    <Visibility aria-hidden className="size-3.5" />
                  ) : (
                    content
                  )}
                </button>
              </span>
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
          {(onSliceSelect || onPointSelect) &&
            " Enter로 현재 항목을 선택하세요."}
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
export function RadialChart(props: ChartProps & SliceSelection) {
  return <Chart {...props} mode="radial" />
}
