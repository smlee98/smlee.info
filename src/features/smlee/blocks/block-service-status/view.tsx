"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Timeline } from "@/features/smlee/components/timeline"

import type { ServiceStatusFlowProps } from "./props"

import "./style.css"

export function ServiceStatusFlow({
  services,
  checkedAt,
  onRefresh,
}: ServiceStatusFlowProps) {
  const [active, setActive] = useState(
    services.find((s) => s.state !== "정상")?.id ?? services[0]?.id ?? ""
  )
  const [open, setOpen] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const current = services.find((s) => s.id === active)
  const impact = services.filter((s) => s.state !== "정상")
  const format = (time: Date) =>
    time.toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })
  async function refresh() {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      await onRefresh()
    } catch {
      setError("상태를 확인하지 못했어요. 마지막 확인 결과를 표시해요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-service-status">
      <h2>
        {impact.length
          ? impact.length + "개 기능에 영향이 있어요"
          : "모든 기능이 정상이에요"}
      </h2>
      <div className="smlee-block-service-status-layout">
        <div>
          {services.map((s) => (
            <ActionButton
              variant="plain"
              key={s.id}
              className="smlee-block-service-status-service"
              aria-pressed={s.id === active}
              onClick={() => {
                setActive(s.id)
                setOpen([])
              }}
            >
              <strong>{s.title}</strong>
              <span data-normal={s.state === "정상"}>{s.state}</span>
            </ActionButton>
          ))}
        </div>
        {current && (
          <section className="smlee-stack">
            <h3>{current.title} 복구 기록</h3>
            {current.events.length ? (
              <Timeline
                events={[...current.events]
                  .sort((a, b) => b.time.getTime() - a.time.getTime())
                  .map((e) => ({
                    id: e.time.toISOString(),
                    date: format(e.time),
                    title: e.message,
                    detail: current.title + " · " + e.message,
                  }))}
                expanded={open}
                onToggle={(id) =>
                  setOpen((prev) =>
                    prev.includes(id)
                      ? prev.filter((x) => x !== id)
                      : [...prev, id]
                  )
                }
              />
            ) : (
              <p className="smlee-muted">최근 장애가 없어요.</p>
            )}
          </section>
        )}
      </div>
      <div className="smlee-row">
        <p className="smlee-caption smlee-muted">
          마지막 확인 {format(checkedAt)}
        </p>
        <Button
          label={busy ? "확인 중" : "새로고침"}
          disabled={busy}
          onPress={refresh}
        />
      </div>
      {error && (
        <p role="alert" className="smlee-error">
          {error}
        </p>
      )}
    </section>
  )
}
