"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"
import { Stepper } from "@/features/smlee/components/stepper"

export default function Example() {
  const [current, setCurrent] = useState("인원"),
    [count, setCount] = useState(2),
    [seats, setSeats] = useState(2),
    [done, setDone] = useState(false)
  const steps = [
    { id: "인원", label: "인원", valid: count > 0 },
    { id: "좌석", label: "좌석", valid: seats >= count },
    { id: "검토", label: "검토", valid: seats >= count },
  ]
  return (
    <div className="smlee-stepper-request">
      <strong>공연 신청</strong>
      {done ? (
        <>
          <output>
            {count}명, 좌석 {seats}개로 신청했어요.
          </output>
          <ActionButton variant="secondary" onClick={() => setDone(false)}>
            수정하기
          </ActionButton>
        </>
      ) : (
        <>
          {current === "인원" ? (
            <Label>
              참석 인원
              <TextInput
                type="number"
                min={1}
                max={6}
                value={count}
                onChange={(e) =>
                  setCount(Math.min(6, Math.max(1, Number(e.target.value))))
                }
              />
            </Label>
          ) : current === "좌석" ? (
            <Label>
              좌석 수
              <TextInput
                type="number"
                min={1}
                max={6}
                value={seats}
                onChange={(e) =>
                  setSeats(Math.min(6, Math.max(1, Number(e.target.value))))
                }
              />
              {seats < count && (
                <span className="smlee-error">
                  좌석을 {count - seats}개 더 골라 주세요.
                </span>
              )}
            </Label>
          ) : (
            <p>
              {count}명이 좌석 {seats}개를 이용해요.
            </p>
          )}
          <Stepper
            steps={steps}
            current={current}
            onChange={setCurrent}
            onFinish={() => setDone(true)}
          />
        </>
      )}
    </div>
  )
}
