"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { DatePicker } from "@/features/smlee/components/date-picker"

import type { InvoicesFlowProps } from "./props"

import "./style.css"

export function InvoicesFlow({
  invoices,
  onPeriod,
  onReceipt,
}: InvoicesFlowProps) {
  const [range, setRange] = useState(() => {
    const all = invoices.map((i) => i.date.getTime())
    return all.length
      ? [new Date(Math.min(...all)), new Date(Math.max(...all))]
      : [new Date(), new Date()]
  })
  const [current, setCurrent] = useState("")
  const [pending, setPending] = useState("")
  const [error, setError] = useState("")
  const [receipt, setReceipt] = useState("")
  const selected = invoices.find((i) => i.id === current)
  const items = invoices
    .filter(
      (i) =>
        i.date.toDateString() === range[1].toDateString() ||
        (i.date >= range[0] && i.date <= range[1])
    )
    .sort((a, b) => b.date.getTime() - a.date.getTime())
  const date = (d: Date) =>
    d.toLocaleDateString("ko-KR", { dateStyle: "medium" })
  const money = (n: number) => n.toLocaleString("ko-KR") + "원"
  async function open(id: string) {
    if (pending) return
    setPending(id)
    setError("")
    try {
      await onReceipt(id)
      setReceipt(id)
    } catch {
      setError("영수증을 열지 못했어요. 다시 시도해 주세요.")
    } finally {
      setPending("")
    }
  }
  return (
    <section className="smlee-block-invoices">
      <h2>청구 내역</h2>
      <DatePicker
        label="청구 기간"
        start={range[0]}
        end={range[1]}
        range
        onChange={(start, end) => {
          const last = end ?? start
          setCurrent("")
          setReceipt("")
          setRange([start, last])
          onPeriod(start, last)
        }}
      />
      {!items.length && (
        <p role="status">
          이 기간에는 결제 내역이 없어요. 다른 기간을 골라 주세요.
        </p>
      )}
      {items.map((i) => (
        <div key={i.id}>
          <ActionButton
            variant="plain"
            className="smlee-block-invoices-row"
            aria-expanded={i.id === current}
            disabled={!!pending}
            onClick={() => {
              setCurrent(i.id === current ? "" : i.id)
              setReceipt("")
              setError("")
            }}
          >
            <span>{date(i.date)}</span>
            <span>{i.status}</span>
            <strong>{money(i.total)}</strong>
          </ActionButton>
          {selected?.id === i.id && (
            <div className="smlee-block-invoices-detail">
              <h3>결제 상세</h3>
              {i.status === "완료" && i.receipt ? (
                <>
                  {receipt === i.id ? (
                    <div className="smlee-stack">
                      <strong>예시 영수증</strong>
                      <p>
                        {date(i.date)} · {money(i.total)}
                      </p>
                      <p>{i.receipt}</p>
                      <ActionButton
                        variant="secondary"
                        onClick={() => setReceipt("")}
                      >
                        영수증 닫기
                      </ActionButton>
                    </div>
                  ) : (
                    <ActionButton
                      variant="secondary"
                      disabled={!!pending}
                      onClick={() => void open(i.id)}
                    >
                      영수증 열기
                    </ActionButton>
                  )}
                </>
              ) : (
                <p>
                  {i.status === "실패"
                    ? "결제가 처리되지 않았어요. 결제 수단을 확인해 주세요."
                    : i.status === "대기"
                      ? "결제 결과를 기다리고 있어요."
                      : "영수증이 없어요."}
                </p>
              )}
              {error && (
                <p className="smlee-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          )}
        </div>
      ))}
    </section>
  )
}
