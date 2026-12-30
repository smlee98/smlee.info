"use client"

import { useState } from "react"

import { NumberField } from "@/components/ui/number-field"
import { NumberValue } from "@/components/ui/number-value"

function normalize(input: HTMLInputElement) {
  if (!input.value) return ""
  const step = Number(input.step)
  const snapped = Math.round(input.valueAsNumber / step) * step
  return String(
    Math.max(Number(input.min), Math.min(Number(input.max), snapped))
  )
}
export function NumberExample() {
  const [amount, setAmount] = useState("9900")
  const [editing, setEditing] = useState(false)
  return (
    <div className="relative grid w-full max-w-64 gap-2">
      <NumberField
        label="예산"
        onFocus={() => setEditing(true)}
        repeat
        className="[&_button]:size-11 [&_input]:h-11 [&_input]:text-lg [&_input:not(:focus)]:text-transparent"
        name="budget"
        min={0}
        step={100}
        max={10_000_000}
        value={amount}
        onChange={(event) => setAmount(event.currentTarget.value)}
        onBlur={(event) => {
          setEditing(false)
          setAmount(normalize(event.currentTarget))
        }}
      />
      {!editing && amount && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-12 bottom-7 grid h-11 place-items-center text-[16px] font-semibold tabular-nums"
        >
          {Number(amount).toLocaleString("ko-KR")}원
        </span>
      )}
      <output className="h-5 text-center text-[14px] text-muted-foreground">
        {amount ? "100원씩" : "예산 금액을 입력해 주세요."}
      </output>
    </div>
  )
}

export function QuantityExample() {
  const [quantity, setQuantity] = useState("9")
  return (
    <div className="group/quantity relative w-full max-w-56">
      <NumberField
        className="w-full [&_button]:size-11 [&_input]:h-11 [&_input:not(:focus)]:text-transparent"
        label="수량"
        min={0}
        max={99}
        repeat
        value={quantity}
        onChange={(event) => setQuantity(event.currentTarget.value)}
        onBlur={(event) => setQuantity(normalize(event.currentTarget))}
      />
      {quantity && (
        <NumberValue
          value={Number(quantity)}
          aria-hidden
          className="pointer-events-none absolute inset-x-11 bottom-5 flex h-11 items-center justify-center text-lg font-semibold group-has-[input:focus]/quantity:invisible"
        />
      )}
      <div className="mt-3 flex gap-1" aria-label="최대 99개">
        {Array.from({ length: 10 }, (_, i) => (
          <span
            key={i}
            className="h-2 flex-1 rounded-full"
            style={{
              backgroundColor:
                i < Math.ceil(Number(quantity) / 10)
                  ? "var(--ui-action,var(--primary))"
                  : "var(--muted)",
            }}
          />
        ))}
      </div>
    </div>
  )
}
