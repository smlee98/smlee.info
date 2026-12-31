"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Dialog } from "@/features/smlee/components/modal"

import type { DevicesFlowProps } from "./props"

import "./style.css"

export function DevicesFlow({ devices, onRevoke }: DevicesFlowProps) {
  const [target, setTarget] = useState("")
  const [error, setError] = useState("")
  const selected = devices.find((d) => d.id === target && !d.current)
  const date = (d: Date) =>
    d.toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })
  return (
    <section className="smlee-block-devices">
      <h2>로그인한 기기</h2>
      {[...devices]
        .sort(
          (a, b) =>
            Number(b.current) - Number(a.current) ||
            b.lastSeen.getTime() - a.lastSeen.getTime()
        )
        .map((d) => (
          <div
            className="smlee-block-devices-device"
            key={d.id}
            data-current={d.current}
          >
            <div>
              <h3>
                {d.name} {d.current && <span>이 기기</span>}
              </h3>
              <p className="smlee-muted">최근 접속 {date(d.lastSeen)}</p>
            </div>
            {!d.current && (
              <ActionButton
                variant="secondary"
                onClick={() => {
                  setError("")
                  setTarget(d.id)
                }}
              >
                로그아웃
              </ActionButton>
            )}
          </div>
        ))}
      {selected && (
        <Dialog
          open
          title="이 기기에서 로그아웃할까요?"
          onClose={() => setTarget("")}
          onConfirm={async () => {
            try {
              await onRevoke(selected.id)
              setTarget("")
            } catch {
              setError("연결을 끊지 못했어요. 다시 시도해 주세요.")
              throw Error()
            }
          }}
        >
          <div className="smlee-stack">
            <strong>{selected.name}</strong>
            <p>최근 접속 {date(selected.lastSeen)}</p>
            {error && (
              <p role="alert" className="smlee-error">
                {error}
              </p>
            )}
          </div>
        </Dialog>
      )}
    </section>
  )
}
