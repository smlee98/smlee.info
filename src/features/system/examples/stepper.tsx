"use client"

import { useState } from "react"
import { ArrowRight, RotateCcw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Stepper } from "@/components/ui/stepper"

const steps = [
  { label: "정보 입력", hint: "팀 이름과 사용할 주소를 입력해요." },
  { label: "검토", hint: "팀을 만들기 전에 입력한 내용을 확인해요." },
  { label: "완료", hint: "이제 팀에 멤버를 초대할 수 있어요." },
]

export default function Example() {
  const [step, setStep] = useState("0")
  const index = Number(step)
  const done = index === steps.length - 1
  return (
    <div className="grid w-full max-w-68 gap-3 rounded-2xl border border-border/70 bg-popover p-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">팀 만들기</h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {index + 1} / {steps.length}
        </span>
      </div>
      <Stepper
        aria-label="등록 단계"
        value={step}
        onValueChange={setStep}
        steps={steps.map(({ label }, i) => ({
          id: String(i),
          label,
          status: i < index ? "complete" : undefined,
          disabled: i > index + 1,
        }))}
      />
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
        <p
          className="min-w-20 flex-1 text-xs leading-5 text-muted-foreground"
          role="status"
        >
          {steps[index].hint}
        </p>
        <Button
          variant="secondary"
          size="xs"
          onClick={() => setStep(done ? "0" : String(index + 1))}
        >
          {done ? "처음부터" : "다음"}
          {done ? <RotateCcw aria-hidden /> : <ArrowRight aria-hidden />}
        </Button>
      </div>
    </div>
  )
}
