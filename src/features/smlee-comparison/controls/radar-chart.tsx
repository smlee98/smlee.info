"use client"

import {
  ChartContainer,
  ChartTooltipContent,
  useInspection,
  type ChartConfig,
} from "./chart"
import { Empty, EmptyHeader, EmptyTitle } from "./empty-state"
import styles from "./polar.module.css"

type RadarSeries = { label: string; scores: number[] }
type RadarChartProps = {
  label: string
  axes: string[]
  series: RadarSeries[]
  max?: number
  compact?: boolean
}

function position(index: number, count: number, radius: number) {
  const angle = (index * Math.PI * 2) / count
  return [
    Number((100 + Math.sin(angle) * radius).toFixed(4)),
    Number((100 - Math.cos(angle) * radius).toFixed(4)),
  ]
}

export function RadarChart({
  label,
  axes,
  series,
  max = 5,
  compact = false,
}: RadarChartProps) {
  const { selected, point, dismiss } = useInspection(axes.length)
  const current = selected ?? 0
  const valid =
    axes.length === 5 &&
    series.length > 0 &&
    series.length <= 2 &&
    max > 0 &&
    Number.isFinite(max) &&
    series.every(
      ({ scores }) =>
        scores.length === axes.length &&
        scores.every((score) => score >= 0 && score <= max)
    )
  const config: ChartConfig = {}
  const lines = series.map(({ label, scores }, index) => {
    const dataKey = "series" + index
    const color = index === 0 ? "var(--primary)" : "var(--chart-secondary)"
    config[dataKey] = { label, color }
    return {
      dataKey,
      color,
      points: scores.map((score, i) =>
        position(i, axes.length, (88 * score) / max)
      ),
    }
  })
  return (
    <ChartContainer
      data-slot="radar-chart"
      aria-label={label}
      config={config}
      className={styles.radar}
      data-size={compact ? "compact" : "default"}
      {...dismiss}
    >
      {valid ? (
        <>
          <div className={styles.web}>
            <svg viewBox="0 0 200 200" aria-hidden="true">
              {[0.2, 0.4, 0.6, 0.8, 1].map((scale) => (
                <polygon
                  key={scale}
                  points={axes
                    .map((_, i) =>
                      position(i, axes.length, 88 * scale).join(",")
                    )
                    .join(" ")}
                  fill="none"
                  stroke="var(--control-track)"
                  strokeWidth="1"
                />
              ))}
              {axes.map((axis, i) => {
                const [x, y] = position(i, axes.length, 88)
                return (
                  <line
                    key={axis}
                    x1="100"
                    y1="100"
                    x2={x}
                    y2={y}
                    stroke={
                      selected === i
                        ? "var(--guide-link)"
                        : "var(--control-track)"
                    }
                    strokeWidth={selected === i ? 1.8 : 1}
                  />
                )
              })}
              {lines
                .slice()
                .reverse()
                .map(({ dataKey, color, points }) => (
                  <g key={dataKey}>
                    <polygon
                      points={points.map((point) => point.join(",")).join(" ")}
                      fill={color}
                      fillOpacity={dataKey === "series0" ? 0.18 : 0.05}
                      stroke={color}
                      strokeWidth={dataKey === "series0" ? 2.5 : 1.6}
                      strokeLinejoin="round"
                      strokeDasharray={
                        dataKey === "series0" ? undefined : "5 3"
                      }
                    />
                    {points.map(([x, y], index) =>
                      dataKey === "series0" ? (
                        <circle
                          key={axes[index]}
                          cx={x}
                          cy={y}
                          r={index === selected ? 5.5 : 3.5}
                          fill={color}
                          stroke="var(--paper)"
                          strokeWidth="1.5"
                        />
                      ) : (
                        <rect
                          key={axes[index]}
                          x={x - 4}
                          y={y - 4}
                          width="8"
                          height="8"
                          fill={color}
                          stroke="var(--paper)"
                          strokeWidth="1.5"
                        />
                      )
                    )}
                  </g>
                ))}
              {axes.map((axis, index) => {
                const angle = (360 * index) / axes.length
                return (
                  <path
                    key={axis}
                    d="M100 100 L100 12"
                    transform={"rotate(" + angle + " 100 100)"}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="22"
                    className={styles.spoke}
                    onPointerEnter={point(index).onPointerEnter}
                    onClick={point(index).onClick}
                  />
                )
              })}
            </svg>
            <div className={styles.axes}>
              {axes.map((axis, i) => {
                const [x, y] = position(i, axes.length, 106)
                const name = [
                  axis,
                  ...series.map((s) => s.label + " " + s.scores[i] + "점"),
                ].join(" ")
                return (
                  <button
                    type="button"
                    key={axis}
                    aria-label={name}
                    style={{ left: x / 2 + "%", top: y / 2 + "%" }}
                    data-side={x < 99 ? "left" : x > 101 ? "right" : "center"}
                    {...point(i)}
                  >
                    {axis}
                  </button>
                )
              })}
            </div>
          </div>
          {!compact && (
            <figcaption
              className={styles.radarCaption}
              aria-live="polite"
              aria-atomic="true"
            >
              <div className={styles.legend} aria-hidden={selected != null}>
                {lines.map(({ dataKey, color }) => (
                  <span key={dataKey}>
                    <i aria-hidden style={{ background: color }} />
                    {config[dataKey].label}
                  </span>
                ))}
                <span>{max}점 만점</span>
              </div>
              <ChartTooltipContent
                aria-hidden={selected == null}
                label={axes[current]}
                payload={lines.map(({ dataKey }, i) => ({
                  dataKey,
                  value: series[i].scores[current],
                  unit: "점",
                }))}
              />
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
