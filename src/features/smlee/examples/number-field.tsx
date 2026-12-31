"use client"

import { useState } from "react"

import { NumberField } from "@/features/smlee/components/number-field"

export default function Example({ sample }: { sample: string }) {
  const quantity = sample === "number-stepper",
    [value, setValue] = useState(quantity ? 99 : 32000)
  return (
    <div className="smlee-number-field-print">
      <strong>독립 잡지 인쇄</strong>
      <NumberField
        label={quantity ? "인쇄 수량" : "인쇄 예산"}
        unit={quantity ? "부" : "원"}
        value={value}
        onChange={setValue}
        min={1}
        max={quantity ? 1200 : 500000}
        step={quantity ? 1 : 1000}
        showStepper={quantity}
      />
      <output>
        {quantity ? "인쇄 비용" : "예산으로 인쇄할 수 있는 수량"}{" "}
        <b>
          {quantity
            ? (value * 400).toLocaleString("ko-KR") + "원"
            : Math.floor(value / 400) + "부"}
        </b>
      </output>
    </div>
  )
}
