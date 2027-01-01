"use client"

import { useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import theme from "../comparison.module.css"
import { cn } from "../controls/utils"
import styles from "./comparison.module.css"
import { Segment } from "./toggle-group"

const periods = ["하루", "한 주", "한 달"]
const ranges = ["최근 1일", "최근 7일", "최근 30일"]
const categories = ["문학", "역사", "예술", "과학", "기타"]
const loans = [
  [2, 6, 8, 7, 5],
  [12, 26, 17, 24, 19],
  [53, 88, 70, 95, 84],
]

function preference(query: string) {
  function subscribe(onChange: () => void) {
    const media = window.matchMedia(query)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }
  return () =>
    useSyncExternalStore(
      subscribe,
      () => window.matchMedia(query).matches,
      () => false
    )
}

const useReducedMotion = preference("(prefers-reduced-motion: reduce)")
const useHighContrast = preference("(prefers-contrast: more)")

export function SegmentComparison() {
  const [index, setIndex] = useState(0)
  const values = loans[index]
  const total = values.reduce((sum, count) => sum + count, 0)
  const peak = Math.max(...values)
  const contrast = useHighContrast()
  const reduced = useReducedMotion()

  function choose(options: string[], value: string) {
    const next = options.indexOf(value)
    if (next >= 0) setIndex(next)
  }

  return (
    <div
      data-slot="layout-wide"
      data-theme="site"
      data-motion-off={reduced}
      data-contrast={contrast}
      className={theme.root}
    >
      <div className={styles.layout}>
        <div className={cn(styles.back, theme.back)}>
          <Link href="/foundations/compare" prefetch={false}>
            <ArrowLeft size={16} aria-hidden="true" />
            인터랙션 비교
          </Link>
        </div>
        <header className={styles.heading}>
          <h1>분할 선택</h1>
          <p>한쪽의 선택 표시를 끌어 놓으면 두 곳의 기간이 함께 바뀌어요.</p>
        </header>
        <section className={styles.stage} aria-label="집계 기간">
          <div className={styles.sample}>
            <Segment
              label="집계 기간"
              options={periods}
              value={periods[index]}
              onChange={(value) => choose(periods, value)}
            />
          </div>
          <div className={styles.sample}>
            <div className={styles.summary}>
              <h2>도서 대출량</h2>
              <output aria-atomic="true">
                {periods[index]} 동안 <strong>{total}권</strong>
              </output>
            </div>
            <Segment
              label="대출량 집계 기간"
              options={ranges}
              value={ranges[index]}
              onChange={(value) => choose(ranges, value)}
            />
            <div
              className={styles.chart}
              role="img"
              aria-label={
                periods[index] +
                " 동안 분야별 대출량, " +
                values
                  .map(
                    (count, position) =>
                      categories[position] + " " + count + "권"
                  )
                  .join(", ")
              }
            >
              {values.map((count, position) => (
                <div className={styles.column} key={categories[position]}>
                  <span>{count}</span>
                  <div
                    className={styles.bar}
                    style={{ height: (count / peak) * 100 + "%" }}
                  />
                  <span className={styles.category}>
                    {categories[position]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
