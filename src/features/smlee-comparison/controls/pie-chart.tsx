"use client"

import { ChartContainer, useInspection, type ChartConfig } from "./chart"
import { Empty, EmptyHeader, EmptyTitle } from "./empty-state"
import styles from "./polar.module.css"

export type PieItem = { label: string; value: number; target?: number }

type PieChartProps = {
  label: string
  items: PieItem[]
  unit?: string
  mode?: "share" | "goals"
  compact?: boolean
}

const colors = [
  "var(--primary)",
  "var(--ink)",
  "var(--chart-secondary)",
  "var(--chart-tertiary)",
  "color-mix(in srgb, var(--primary) 45%, var(--paper))",
]

const format = new Intl.NumberFormat("ko-KR", { maximumFractionDigits: 1 })

function percentage(value: number, total: number) {
  return total > 0 ? (value / total) * 100 : 0
}

export function PieChart({
  label,
  items,
  unit = "건",
  mode = "share",
  compact = false,
}: PieChartProps) {
  const { selected, point, dismiss } = useInspection(items.length)
  const goals = mode === "goals"
  const total = items.reduce((sum, item) => sum + item.value, 0)
  const valid =
    items.length > 0 &&
    items.length <= 5 &&
    items.every(
      ({ value, target }) =>
        Number.isFinite(value) &&
        value >= 0 &&
        (!goals || (target != null && target > 0 && Number.isFinite(target)))
    ) &&
    Number.isFinite(total) &&
    (goals || total > 0)

  const config: ChartConfig = {}
  const rows = items.map((item, index) => {
    const ratio = percentage(item.value, goals ? (item.target ?? 0) : total)
    const color = goals ? "var(--primary)" : colors[index % colors.length]
    config["item" + index] = { label: item.label, color }
    const start = percentage(
      items.slice(0, index).reduce((sum, row) => sum + row.value, 0),
      total
    )
    return { item, color, ratio, start }
  })

  const lowest = goals
    ? rows.reduce<(typeof rows)[number] | undefined>(
        (min, row) => (!min || row.ratio < min.ratio ? row : min),
        undefined
      )
    : undefined
  const active = selected == null ? lowest?.item : items[selected]
  const value = active?.value ?? total
  const spacing = Math.min(28, 72 / Math.max(1, rows.length - 1))
  const summary = active
    ? goals
      ? format.format(active.target!) + unit + " 목표"
      : active.label + " · " + format.format(percentage(value, total)) + "%"
    : "전체"

  return (
    <ChartContainer
      data-slot="pie-chart"
      aria-label={label}
      config={config}
      className={styles.pie}
      data-size={compact ? "compact" : "default"}
      data-mode={mode}
      {...dismiss}
    >
      {valid ? (
        <>
          <div className={styles.plot}>
            <div className={styles.ring}>
              <svg viewBox="0 0 200 200" aria-hidden="true">
                <g transform="rotate(-90 100 100)">
                  {rows.map(({ item, ratio, color, start }, index) => {
                    const radius = goals ? 90 - index * spacing : 79
                    const gap = ratio === 100 ? 0 : Math.min(0.5, ratio * 0.08)
                    const length = goals
                      ? Math.min(100, ratio) * 0.75
                      : Math.max(0, ratio - gap)
                    return (
                      <g
                        key={item.label}
                        onPointerEnter={point(index).onPointerEnter}
                        onClick={point(index).onClick}
                      >
                        {goals && (
                          <circle
                            cx="100"
                            cy="100"
                            r={radius}
                            pathLength="100"
                            strokeDasharray="75 25"
                            stroke="var(--control-track)"
                            strokeWidth="13"
                            strokeLinecap="round"
                            fill="none"
                          />
                        )}
                        {length > 0 && (
                          <circle
                            className={styles.arc}
                            data-active={active === item || undefined}
                            data-dim={
                              (!goals && Boolean(active && active !== item)) ||
                              undefined
                            }
                            cx="100"
                            cy="100"
                            r={radius}
                            pathLength="100"
                            strokeDasharray={length + " " + (100 - length)}
                            strokeDashoffset={goals ? 0 : -start}
                            stroke={
                              goals && active !== item
                                ? "var(--chart-secondary)"
                                : color
                            }
                            strokeWidth={goals ? 13 : 34}
                            strokeLinecap={goals ? "round" : "butt"}
                            fill="none"
                          />
                        )}
                      </g>
                    )
                  })}
                </g>
              </svg>
              {!goals && (
                <div
                  className={styles.center}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <strong>
                    {format.format(value)}
                    {unit}
                  </strong>
                  <span>{summary}</span>
                  {active && (
                    <span>
                      전체 {format.format(total)}
                      {unit}
                    </span>
                  )}
                </div>
              )}
            </div>
            <div className={styles.rows}>
              {rows.map(({ item, ratio, color }, index) => (
                <button
                  key={item.label}
                  type="button"
                  aria-label={
                    item.label +
                    " " +
                    format.format(item.value) +
                    unit +
                    (goals ? " / " + format.format(item.target!) + unit : "") +
                    " " +
                    format.format(ratio) +
                    "%"
                  }
                  data-active={active === item || undefined}
                  style={
                    goals ? { top: 5 + (index * spacing) / 2 + "%" } : undefined
                  }
                  {...point(index)}
                >
                  {!goals && (
                    <span
                      aria-hidden
                      className={styles.swatch}
                      style={{ background: color }}
                    />
                  )}
                  <span>{item.label}</span>
                  <span>{format.format(ratio)}%</span>
                </button>
              ))}
            </div>
          </div>
          {goals && active && (
            <figcaption
              className={styles.caption}
              aria-live="polite"
              aria-atomic="true"
            >
              {active.label +
                " " +
                format.format(active.value) +
                unit +
                " / " +
                summary}
            </figcaption>
          )}
        </>
      ) : (
        <Empty role="status">
          <EmptyHeader>
            <EmptyTitle>표시할 데이터가 없어요</EmptyTitle>
          </EmptyHeader>
        </Empty>
      )}
    </ChartContainer>
  )
}
