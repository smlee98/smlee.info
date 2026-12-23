"use client"

import { useState } from "react"

import { Stepper } from "@/components/ui/stepper"

const labels = ["정보 입력", "검토", "완료"]
export default function Example() {
  const [step, setStep] = useState("0")
  return (
    <Stepper
      className="w-full max-w-64"
      aria-label="등록 단계"
      value={step}
      onValueChange={setStep}
      steps={labels.map((label, i) => ({
        id: String(i),
        label,
        status: i < Number(step) ? "complete" : undefined,
        disabled: i > Number(step) + 1,
      }))}
    />
  )
}
