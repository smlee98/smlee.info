"use client"

import { useState } from "react"
import { CreditCard } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import { Dialog } from "@/features/smlee/components/modal"

import type { PaymentMethodsFlowProps } from "./props"

import "./style.css"

export function PaymentMethodsFlow({
  cards,
  onPrimary,
  onRemove,
}: PaymentMethodsFlowProps) {
  const [target, setTarget] = useState("")
  const [pending, setPending] = useState("")
  const [feedback, setFeedback] = useState("")
  const selected = cards.find((c) => c.id === target && !c.primary)
  async function change(id: string) {
    if (pending) return
    setPending(id)
    setFeedback("")
    try {
      await onPrimary(id)
    } catch {
      setFeedback("기본 결제 수단을 바꾸지 못했어요. 다시 시도해 주세요.")
    } finally {
      setPending("")
    }
  }
  return (
    <section className="smlee-block-payment-methods">
      <h2>결제 수단</h2>
      {cards.map((card) => (
        <div
          className="smlee-block-payment-methods-card"
          key={card.id}
          data-primary={card.primary}
        >
          <div className="smlee-block-payment-methods-name">
            <CreditCard aria-hidden size={24} />
            <div>
              <h3>
                {card.brand} · {card.lastFour.slice(-4)}
              </h3>
              <p className="smlee-caption">
                {card.primary
                  ? "기본 카드 · 다른 카드를 기본으로 지정하면 삭제할 수 있어요."
                  : "등록된 카드"}
              </p>
            </div>
          </div>
          {!card.primary && (
            <div className="smlee-row">
              <ActionButton
                variant="secondary"
                disabled={!!pending}
                onClick={() => void change(card.id)}
              >
                기본으로 지정
              </ActionButton>
              <ActionButton
                variant="plain"
                className="smlee-block-payment-methods-remove"
                disabled={!!pending}
                onClick={() => setTarget(card.id)}
              >
                삭제
              </ActionButton>
            </div>
          )}
        </div>
      ))}
      {!cards.length && <p>등록된 결제 수단이 없어요.</p>}
      {feedback && (
        <p role="alert" className="smlee-error">
          {feedback}
        </p>
      )}
      {selected && (
        <Dialog
          open
          destructive
          title="이 카드를 삭제할까요?"
          onClose={() => setTarget("")}
          onConfirm={async () => {
            await onRemove(selected.id)
            setTarget("")
          }}
        >
          <p>
            {selected.brand} · 끝 번호 {selected.lastFour.slice(-4)}
          </p>
        </Dialog>
      )}
    </section>
  )
}
