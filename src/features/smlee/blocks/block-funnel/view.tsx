"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Progress } from "@/features/smlee/components/progress-bar"
import { Segment } from "@/features/smlee/components/segment"

import type { FunnelFlowProps } from "./props"

import "./style.css"

export function FunnelFlow({ series, onDevice, onStep }: FunnelFlowProps) {
  const [device, setDevice] = useState(series[0]?.device ?? "")
  const [active, setActive] = useState("")
  const all = device === "비교"
  const current = all
    ? series.slice(0, 2)
    : series.filter((s) => s.device === device)
  const steps = [
    ...new Set(current.flatMap((s) => s.steps.map((step) => step.name))),
  ]
  const max = Math.max(1, ...current.map((s) => s.steps[0]?.count ?? 0))
  return (
    <section className="smlee-block-funnel">
      <h2>가입 과정</h2>
      <Segment
        label="기기별 보기"
        options={[
          ...series.map((s) => ({ id: s.device, label: s.device })),
          ...(series.length > 1 ? [{ id: "비교", label: "비교" }] : []),
        ]}
        value={device}
        onChange={(v) => {
          setDevice(v)
          setActive("")
          onDevice(v)
        }}
      />
      {!steps.length && <p>가입 기록이 없어요.</p>}
      {steps.map((name) => (
        <div className="smlee-block-funnel-stage" key={name}>
          <ActionButton
            variant="plain"
            type="button"
            aria-expanded={active === name}
            onClick={() => {
              const next = active === name ? "" : name
              setActive(next)
              onStep(next)
            }}
          >
            <strong>{name}</strong>
            <span>{active === name ? "접기" : "이탈 보기"}</span>
          </ActionButton>
          {current.map((s) => {
            const index = s.steps.findIndex((step) => step.name === name),
              row = s.steps[index],
              previous = s.steps[index - 1]?.count
            if (!row) return <p key={s.device}>{s.device} · 기록 없음</p>
            const rate =
              index === 0
                ? "첫 단계"
                : !previous
                  ? "계산 불가"
                  : ((row.count / previous) * 100).toLocaleString("ko-KR", {
                      maximumFractionDigits: 1,
                    }) + "%"
            return (
              <div className="smlee-block-funnel-line" key={s.device}>
                <div>
                  <span>{s.device}</span>
                  <b>{row.count}명</b>
                  <span>{rate}</span>
                </div>
                <Progress
                  showValue={false}
                  showLabel={false}
                  value={row.count}
                  max={max}
                  label={s.device + " · " + name}
                  unit="명"
                />
                {active === name && (
                  <p>
                    {index === 0
                      ? "첫 방문을 기준으로 계산해요."
                      : previous
                        ? "직전 " +
                          previous +
                          "명 · 이탈 " +
                          Math.max(0, previous - row.count) +
                          "명"
                        : "직전 단계 인원이 없어요."}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </section>
  )
}
