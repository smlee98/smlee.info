"use client"

import { useState } from "react"

import { PaymentMethodsFlow } from "@/features/smlee/blocks/block-payment-methods"

export default function Example() {
  const [cards, setCards] = useState([
    { id: "one", brand: "하늘 카드", lastFour: "1430", primary: true },
    { id: "two", brand: "바다 카드", lastFour: "2841", primary: false },
  ])
  const [failed, setFailed] = useState(false)
  return (
    <div className="smlee-stack">
      <p className="smlee-caption smlee-muted">
        연습용 카드예요. 첫 기본 카드 변경은 오류를 재현해요.
      </p>
      <PaymentMethodsFlow
        cards={cards}
        onPrimary={async (id) => {
          if (!failed) {
            setFailed(true)
            throw Error()
          }
          setCards((prev) => prev.map((c) => ({ ...c, primary: c.id === id })))
        }}
        onRemove={async (id) =>
          setCards((prev) => prev.filter((c) => c.id !== id))
        }
      />
    </div>
  )
}
