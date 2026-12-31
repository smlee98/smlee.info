"use client"

import { useState } from "react"

import { ShareChart } from "@/features/smlee/components/pie-chart"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import type { AcquisitionFlowProps } from "./props"

import "./style.css"

export function AcquisitionFlow({
  sources,
  period,
  onSelect,
  onPeriod,
}: AcquisitionFlowProps) {
  const [id, setId] = useState("")
  const total = sources.reduce((sum, s) => sum + s.visits, 0)
  const sorted = [...sources].sort((a, b) => b.visits - a.visits)
  const percent = (n: number) =>
    n.toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + "%"
  function pick(next: string) {
    const key = id === next ? "" : next
    setId(key)
    onSelect(key)
  }
  return (
    <section className="smlee-block-acquisition">
      <div className="smlee-row">
        <h2>유입 경로</h2>
        <NativeSelect
          aria-label="방문 기간"
          value={period}
          onChange={(e) => {
            setId("")
            onPeriod(e.target.value)
          }}
        >
          {[...new Set([period, "이번 주", "지난주"])].map((p) => (
            <NativeSelectOption key={p}>{p}</NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {total === 0 ? (
        <p role="status">이 기간에는 방문 기록이 없어요.</p>
      ) : (
        <ShareChart
          items={sorted.map((source) => ({
            label: source.name,
            value: source.visits,
          }))}
          mode="share"
          selectedIndex={sorted.findIndex((s) => s.id === id)}
          onSelect={(index) => pick(sorted[index]?.id ?? "")}
          summary={(index, ratio) => {
            const current = sorted[index]
            return (
              <span>
                {current?.name ?? "전체 방문"}{" "}
                <strong>
                  {(current?.visits ?? total).toLocaleString("ko-KR")}건
                </strong>{" "}
                {current && percent(ratio)}
              </span>
            )
          }}
          legend={(index, ratio) => (
            <>
              <span>{sorted[index].name}</span>
              <b>{sorted[index].visits.toLocaleString("ko-KR")}건</b>
              <span>{percent(ratio)}</span>
            </>
          )}
        />
      )}
    </section>
  )
}
