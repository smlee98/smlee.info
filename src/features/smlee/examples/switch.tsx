"use client"

import { useState } from "react"

import { Checkbox } from "@/features/smlee/components/checkbox"
import { Switch } from "@/features/smlee/components/switch"

export default function Example({ sample }: { sample: string }) {
  const [allowed, setAllowed] = useState(true),
    [fail, setFail] = useState(false)
  return (
    <div className="smlee-switch-seats">
      <strong>도서관 예약 허용</strong>
      <Switch
        label="창가 7번"
        description={
          sample === "cell-switch" ? undefined : "오전 9시부터 오후 6시까지"
        }
        checked={allowed}
        onChange={async (value) => {
          await new Promise((r) => setTimeout(r, 420))
          if (fail) throw new Error()
          setAllowed(value)
        }}
      />
      {sample === "cell-switch" && (
        <Switch label="창가 8번" checked disabled onChange={async () => {}} />
      )}
      <Checkbox label="저장 실패 시험하기" checked={fail} onChange={setFail} />
    </div>
  )
}
