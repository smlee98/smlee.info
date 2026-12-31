"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Field } from "@/features/smlee/components/fieldset"
import { Segment } from "@/features/smlee/components/segment"

import type { PlansFlowProps } from "./props"

import "./style.css"

type Quote = Awaited<ReturnType<PlansFlowProps["onQuote"]>>
export function PlansFlow({
  plans,
  currentId,
  onQuote,
  onChange,
}: PlansFlowProps) {
  const [annual, setAnnual] = useState(false)
  const [id, setId] = useState(currentId)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const [completed, setCompleted] = useState(false)
  const selected = plans.find((p) => p.id === id)
  const money = (n: number) =>
    n.toLocaleString("ko-KR", { maximumFractionDigits: 0 }) + "원"
  function clear() {
    setQuote(null)
    setError("")
    setCompleted(false)
  }
  async function check() {
    if (!selected || pending) return
    setPending(true)
    clear()
    try {
      setQuote(await onQuote(id, annual))
    } catch {
      setError("청구 금액을 확인하지 못했어요. 다시 조회해 주세요.")
    } finally {
      setPending(false)
    }
  }
  async function confirm() {
    if (pending || !quote || completed) return
    setPending(true)
    try {
      await onChange(id, annual)
      setCompleted(true)
      setError("")
    } catch {
      setError("요금제를 변경하지 못했어요. 금액을 다시 확인해 주세요.")
      setQuote(null)
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-plans">
      <h2>요금제 선택</h2>
      <Field legend="요금제 선택" disabled={pending}>
        <Segment
          label="결제 주기"
          options={[
            { id: "monthly", label: "월간" },
            { id: "annual", label: "연간" },
          ]}
          value={annual ? "annual" : "monthly"}
          onChange={(v) => {
            setAnnual(v === "annual")
            clear()
          }}
        />
        <div className="smlee-block-plans-options">
          {plans.map((p) => (
            <ActionButton
              variant="plain"
              key={p.id}
              className="smlee-block-plans-plan"
              aria-pressed={p.id === id}
              onClick={() => {
                setId(p.id)
                clear()
              }}
            >
              <span>
                {p.name} {p.id === currentId && "· 이용 중"}
              </span>
              <strong>{money(annual ? p.annual : p.monthly)}</strong>
              <span>
                {annual
                  ? "연간 총액 · 월 " + money(p.annual / 12)
                  : "월간 청구액"}
              </span>
              {p.benefits.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </ActionButton>
          ))}
        </div>
      </Field>
      {error && (
        <p role="alert" className="smlee-error">
          {error}
        </p>
      )}
      {quote && selected ? (
        <section className="smlee-block-plans-quote">
          <h3>
            {selected.name} · {annual ? "연간" : "월간"}
          </h3>
          <p>적용일 {quote.effective.toLocaleDateString("ko-KR")}</p>
          <p>
            청구 예정액 <strong>{money(quote.total)}</strong>
          </p>
          {completed ? (
            <p role="status">변경일에 새 요금제가 적용돼요.</p>
          ) : (
            <div className="smlee-row">
              <ActionButton
                variant="secondary"
                disabled={pending}
                onClick={clear}
              >
                취소
              </ActionButton>
              <Button
                label="요금제 변경"
                disabled={pending}
                onPress={confirm}
              />
            </div>
          )}
        </section>
      ) : (
        <Button
          label={pending ? "조회 중" : "청구 금액 확인"}
          disabled={!selected || pending}
          onPress={check}
        />
      )}
    </section>
  )
}
