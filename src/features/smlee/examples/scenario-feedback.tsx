"use client"

import { useEffect, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Progress } from "@/features/smlee/components/progress-bar"

export default function FeedbackCheck({ sample }: { sample: string }) {
  const [step, mark] = useState(0)
  const [running, toggle] = useState(false)
  useEffect(() => {
    if (!running) return
    const task = setTimeout(() => {
      mark(step + 1)
      if (step === 7) toggle(false)
    }, 360)
    return () => clearTimeout(task)
  }, [running, step])
  return (
    <div className="smlee-stack">
      <h3 className="smlee-title">산책 사진 8장 정리</h3>
      <Progress
        label="앨범에 추가"
        value={step}
        max={8}
        variant={sample === "ProgressOval" ? "ring" : "bar"}
      />
      <ActionButton
        variant="plain"
        className={running ? "smlee-secondary" : "smlee-action"}
        onClick={() => {
          mark(0)
          toggle(!running)
        }}
      >
        {running ? "작업 취소" : step ? "다시 시작" : "정리 시작"}
      </ActionButton>
      <p role="status">
        {step === 8
          ? "사진 8장을 새 앨범에 담았어요."
          : running
            ? "사진을 정리하고 있어요."
            : "취소하면 원래 앨범에 그대로 남아요."}
      </p>
    </div>
  )
}
