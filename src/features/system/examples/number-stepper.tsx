"use client"

import { useState } from "react"

import { NumberField } from "@/components/ui/number-field"
import { NumberValue } from "@/components/ui/number-value"

export default function Example() {
  const [quantity, setQuantity] = useState("9")
  return (
    <div className="group/quantity relative w-full max-w-44">
      <NumberField
        className="w-full [&_input:not(:focus)]:text-transparent"
        label="수량"
        min={0}
        max={99}
        repeat
        value={quantity}
        onChange={(event) => setQuantity(event.currentTarget.value)}
      />
      {quantity && (
        <NumberValue
          value={Number(quantity)}
          aria-hidden
          className="pointer-events-none absolute inset-x-11 bottom-0 flex h-10 items-center justify-center text-lg font-semibold group-has-[input:focus]/quantity:invisible"
        />
      )}
    </div>
  )
}
