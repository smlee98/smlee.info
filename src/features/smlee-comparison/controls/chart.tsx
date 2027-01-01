"use client"

import * as React from "react"

import styles from "./chart.module.css"
import { cn } from "./utils"

export type ChartConfig = Record<string, { label: string; color: string }>

const ChartContext = React.createContext<ChartConfig | null>(null)

function useChart() {
  const config = React.useContext(ChartContext)
  if (!config)
    throw new Error("useChart must be used within a <ChartContainer />")
  return config
}

export function ChartContainer({
  config,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"figure"> & { config: ChartConfig }) {
  const colors = Object.fromEntries(
    Object.entries(config).map(([key, item]) => ["--color-" + key, item.color])
  )
  return (
    <ChartContext.Provider value={config}>
      <figure
        data-picture=""
        data-slot="chart"
        className={cn(styles.figure, className)}
        style={{ ...colors, ...style }}
        {...props}
      >
        {children}
      </figure>
    </ChartContext.Provider>
  )
}

type ChartValue = {
  dataKey: string
  value: number | null
  unit?: string
  missingLabel?: string
}

function format({ value, unit = "", missingLabel = "값 없음" }: ChartValue) {
  return value == null || !Number.isFinite(value)
    ? missingLabel
    : value.toLocaleString("ko-KR") + unit
}

export function ChartTooltipContent({
  label,
  payload,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  label?: string
  payload: ChartValue[]
}) {
  const config = useChart()
  return (
    <div
      data-slot="chart-tooltip"
      className={cn(styles.tooltip, className)}
      {...props}
    >
      {label && <strong>{label}</strong>}
      {payload.map((entry) => (
        <div key={entry.dataKey} className={styles.reading}>
          <span className={styles.key}>
            <span
              className={styles.dot}
              style={{ background: config[entry.dataKey].color }}
            />
            {config[entry.dataKey].label}
          </span>
          <strong>{format(entry)}</strong>
        </div>
      ))}
    </div>
  )
}

type ChartProps = {
  label: string
  unit?: string
  size?: "compact" | "default"
}

type ChartSeries = { label: string; values: (number | null)[] }
type LineProps = ChartProps & {
  labels: string[]
  series: ChartSeries[]
  mode?: "line" | "area" | "stack" | "mixed"
}
type BarProps = ChartProps & {
  items: { label: string; value: number | null }[]
  highlight?: string
  orientation?: "horizontal" | "vertical"
}

function scale(values: (number | null)[]) {
  const numbers = values.filter(
    (v): v is number => v != null && Number.isFinite(v)
  )
  const low = Math.min(0, ...numbers)
  const high = Math.max(0, ...numbers)
  const raw = (high - low || 4) / 4
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].find((n) => n * magnitude >= raw)! * magnitude
  const start = Math.floor(low / step)
  const end = Math.ceil(high / step) || (low < 0 ? 0 : 4)
  const ticks = Array.from(
    { length: end - start + 1 },
    (_, i) => (i + start) * step
  )
  const position = (value: number) =>
    ((value / step - start) / (end - start)) * 100
  return { ticks, position }
}

export function useInspection(count: number) {
  const [active, setActive] = React.useState<number | null>(null)
  const [tab, setTab] = React.useState(0)
  const selected = active != null && active < count ? active : null
  function point(i: number) {
    return {
      tabIndex: i === Math.min(tab, count - 1) ? 0 : -1,
      "aria-pressed": selected === i,
      onFocus: () => {
        setTab(i)
        setActive(i)
      },
      onPointerEnter: (event: React.PointerEvent) => {
        if (event.pointerType === "mouse") setActive(i)
      },
      onClick: () => {
        setTab(i)
        setActive(i)
      },
      onKeyDown: (event: React.KeyboardEvent<HTMLElement | SVGElement>) => {
        const key = event.key
        if (key === "Escape") {
          setActive(null)
          return
        }
        const delta = ["ArrowLeft", "ArrowUp"].includes(key) ? -1 : 1
        if (
          ![
            "ArrowRight",
            "ArrowLeft",
            "ArrowUp",
            "ArrowDown",
            "Home",
            "End",
          ].includes(key)
        )
          return
        event.preventDefault()
        const next =
          key === "Home"
            ? 0
            : key === "End"
              ? count - 1
              : Math.min(count - 1, Math.max(0, i + delta))
        const nodes = event.currentTarget.parentElement?.querySelectorAll<
          HTMLElement | SVGElement
        >("button,[role=button]")
        nodes?.[next]?.focus()
        setActive(next)
      },
    }
  }
  return {
    selected,
    point,
    dismiss: {
      onBlur: (event: React.FocusEvent<HTMLElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
      },
      onPointerLeave: (event: React.PointerEvent<HTMLElement>) => {
        if (event.pointerType === "mouse") {
          const focused = event.currentTarget.querySelector(
            "button:focus-visible"
          )
          setActive(focused ? tab : null)
        }
      },
    },
  }
}

function Axis({ range }: { range: ReturnType<typeof scale> }) {
  return (
    <div className={styles.axis} aria-hidden>
      {range.ticks.map((v) => (
        <span
          key={v}
          className={styles.tick}
          style={
            { "--position": range.position(v) + "%" } as React.CSSProperties
          }
          data-zero={v === 0}
        >
          <span>{v.toLocaleString("ko-KR")}</span>
        </span>
      ))}
    </div>
  )
}

function Selection({
  index,
  count,
  label,
  payload,
  anchor,
}: {
  index: number
  count: number
  label: string
  payload: ChartValue[]
  anchor: number
}) {
  const ratio = ((index + 0.5) / count) * 100
  return (
    <ChartTooltipContent
      aria-hidden
      className={styles.selection}
      data-placement={anchor > 55 ? "below" : "above"}
      label={label}
      payload={payload}
      style={
        {
          "--focus": ratio + "%",
          "--anchor": anchor + "%",
        } as React.CSSProperties
      }
    />
  )
}

function DrawLine({
  values,
  range,
  area,
  lower,
  color,
  secondary,
}: {
  values: (number | null)[]
  range: ReturnType<typeof scale>
  area: boolean
  lower: (number | null)[]
  color: string
  secondary: boolean
}) {
  const segments: number[][] = []
  values.forEach((v, i) => {
    if (v == null) return
    if (i === 0 || values[i - 1] == null) segments.push([])
    segments.at(-1)!.push(i)
  })
  const fillId = React.useId().replaceAll(":", "")
  const x = (i: number) => ((i + 0.5) * 100) / values.length
  const y = (v: number) => 100 - range.position(v)
  function curve(segment: number[], data: (number | null)[]) {
    const points = segment.map((i) => y(data[i] ?? 0))
    const slope = (i: number) => {
      const before = points[i] - points[i - 1]
      const after = points[i + 1] - points[i]
      if (i === 0) return after
      if (i === points.length - 1) return before
      return before * after <= 0 ? 0 : (2 * before * after) / (before + after)
    }
    return segment
      .map((i, j) => {
        if (j === 0) return x(i) + "," + points[j]
        const dx = (x(i) - x(segment[j - 1])) / 3
        return (
          "C" +
          [
            x(segment[j - 1]) + dx,
            points[j - 1] + slope(j - 1) / 3,
            x(i) - dx,
            points[j] - slope(j) / 3,
            x(i),
            points[j],
          ].join(" ")
        )
      })
      .join(" ")
  }
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={styles.line}
      aria-hidden
    >
      <defs>
        <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={color} stopOpacity={0.25} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      {segments.map((segment) => {
        const path = "M" + curve(segment, values)
        const reverse = "L" + curve([...segment].reverse(), lower)
        return (
          <g key={segment[0]}>
            {(area || !secondary) && (
              <path
                d={path + reverse + "Z"}
                fill={area ? color : "url(#" + fillId + ")"}
                fillOpacity={area ? (secondary ? 0.16 : 0.24) : 1}
              />
            )}
            <path
              d={path}
              stroke={color}
              fill="none"
              strokeWidth={secondary ? 1.5 : 2.75}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        )
      })}
    </svg>
  )
}

const colors = [
  "var(--primary)",
  "var(--chart-secondary)",
  "var(--chart-tertiary)",
  "var(--chart-fourth)",
  "var(--chart-fifth)",
]

export function LineChart({
  label,
  labels,
  series,
  mode = "line",
  size = "default",
  unit = "건",
}: LineProps) {
  const { selected, point, dismiss } = useInspection(labels.length)
  const config = Object.fromEntries(
    series.map((s, i) => [
      "series" + i,
      { label: s.label, color: colors[i % colors.length] },
    ])
  )
  const payload = (i: number) => {
    const entries = series.map((s, j) => ({
      dataKey: "series" + j,
      value: s.values[i] ?? null,
      missingLabel: "기록 없음",
      unit,
    }))
    if (mode === "stack")
      entries.push({
        dataKey: "total",
        missingLabel: "기록 없음",
        value: entries.every((entry) => entry.value != null)
          ? entries.reduce((sum, entry) => sum + (entry.value ?? 0), 0)
          : null,
        unit,
      })
    return entries
  }
  if (mode === "stack") config.total = { label: "합계", color: "var(--ink)" }
  const layers = series.map((s, j) => {
    const lower = labels.map((_, i) =>
      mode === "stack"
        ? series
            .slice(0, j)
            .reduce((sum, item) => sum + (item.values[i] ?? 0), 0)
        : 0
    )
    const values = labels.map((_, i) =>
      s.values[i] == null ? null : s.values[i]! + lower[i]
    )
    return { values, lower, color: config["series" + j].color }
  })
  const range = scale(layers.flatMap((s) => s.values))
  const mixed = mode === "mixed"
  const area = mode === "stack" || mode === "area"
  return (
    <ChartContainer
      config={config}
      data-slot="line-chart"
      aria-label={label}
      data-size={size}
      {...dismiss}
    >
      <figcaption className={styles.legend}>
        {series.map((s, j) => (
          <span key={s.label} className={styles.key}>
            <span
              className={styles.swatch}
              data-kind={mixed && j === 0 ? "bar" : j === 0 ? "line" : "ring"}
              style={{ color: layers[j].color }}
            />
            {s.label}
          </span>
        ))}
      </figcaption>
      <div className={styles.plot}>
        <Axis range={range} />
        {layers.map((layer, j) =>
          mixed && j === 0 ? null : (
            <DrawLine
              key={j}
              {...layer}
              area={area}
              secondary={j > 0}
              range={range}
            />
          )
        )}
        <div className={styles.points}>
          {labels.map((day, i) => (
            <button
              type="button"
              key={day}
              {...point(i)}
              className={styles.point}
              aria-label={[
                day,
                ...payload(i).map(
                  (entry) => config[entry.dataKey].label + " " + format(entry)
                ),
              ].join(", ")}
            >
              <span className={styles.name}>{day}</span>
              {layers.map(({ values, color }, j) => {
                const value = values[i]
                if (value == null) return null
                const position = range.position(value)
                return mixed && j === 0 ? (
                  <span
                    key={j}
                    className={styles.column}
                    style={{ height: position + "%", background: color }}
                  />
                ) : (
                  <span
                    key={j}
                    className={styles.marker}
                    data-secondary={j > 0}
                    style={{ bottom: position + "%", color }}
                  />
                )
              })}
            </button>
          ))}
        </div>
        {selected != null && (
          <Selection
            index={selected}
            count={labels.length}
            label={labels[selected]}
            payload={payload(selected)}
            anchor={Math.max(
              0,
              ...layers.map(({ values }) =>
                range.position(values[selected] ?? 0)
              )
            )}
          />
        )}
      </div>
    </ChartContainer>
  )
}

export function BarChart({
  label,
  items,
  highlight,
  orientation = "vertical",
  unit = "건",
  size = "default",
}: BarProps) {
  const { selected, point, dismiss } = useInspection(items.length)
  const horizontal = orientation === "horizontal"
  const range = scale(items.map(({ value }) => value))
  const zero = range.position(0)
  const config = {
    value: {
      label,
      color:
        selected != null && (items[selected].value ?? 0) < 0
          ? "var(--danger)"
          : "var(--primary)",
    },
  }
  return (
    <ChartContainer
      config={config}
      aria-label={label}
      data-slot="bar-chart"
      data-size={size}
      data-orientation={orientation}
      {...dismiss}
    >
      <div className={styles.plot}>
        <Axis range={range} />
        <div className={styles.points}>
          {items.map(({ label: name, value }, i) => {
            const pos = value == null ? zero : range.position(value)
            const length = Math.abs(pos - zero)
            const start = Math.min(pos, zero)
            const text = format({ dataKey: "value", value, unit })
            return (
              <button
                type="button"
                key={name}
                {...point(i)}
                aria-label={name + " " + text}
                className={styles.point}
                data-negative={value != null && value < 0}
                data-empty={value == null}
                data-muted={highlight != null && highlight !== name}
              >
                <span className={styles.name}>{name}</span>
                {value != null && value !== 0 && (
                  <span
                    className={styles.bar}
                    style={
                      horizontal
                        ? { left: start + "%", width: length + "%" }
                        : { bottom: start + "%", height: length + "%" }
                    }
                  />
                )}
                <span
                  className={styles.amount}
                  data-slot={
                    horizontal && selected === i ? "chart-tooltip" : undefined
                  }
                  style={
                    horizontal ? { left: pos + "%" } : { bottom: pos + "%" }
                  }
                >
                  {horizontal && selected === i ? (
                    <>
                      <span className={styles.sr}>{name} </span>
                      {text}
                    </>
                  ) : value == null ? (
                    "—"
                  ) : (
                    value.toLocaleString("ko-KR")
                  )}
                </span>
              </button>
            )
          })}
        </div>
        {!horizontal && selected != null && (
          <Selection
            index={selected}
            count={items.length}
            label={items[selected].label}
            payload={[{ dataKey: "value", value: items[selected].value, unit }]}
            anchor={range.position(items[selected].value ?? 0)}
          />
        )}
      </div>
    </ChartContainer>
  )
}
