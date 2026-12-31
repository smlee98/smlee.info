"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Progress } from "@/features/smlee/components/progress-bar"

import type { ChecklistFlowProps } from "./props"

import "./style.css"

export function ChecklistFlow({ tasks, onToggle, onOpen }: ChecklistFlowProps) {
  const [busy, setBusy] = useState("")
  const [error, setError] = useState("")
  const done = tasks.filter((t) => t.done).length
  const next = tasks.find((t) => !t.done)
  async function change(id: string, done: boolean) {
    if (busy) return
    setBusy(id)
    setError("")
    try {
      await onToggle(id, done)
    } catch {
      setError(id)
    } finally {
      setBusy("")
    }
  }
  return (
    <section className="smlee-block-checklist">
      <div className="smlee-block-checklist-summary">
        <h2>첫 작업 준비하기</h2>
        {tasks.length ? (
          <>
            <Progress
              value={done}
              max={tasks.length}
              label="완료한 작업"
              unit="개"
            />
            <p role="status">
              {next
                ? "다음은 " + next.title + "예요."
                : "모든 준비를 마쳤어요."}
            </p>
          </>
        ) : (
          <p>등록된 작업이 없어요.</p>
        )}
      </div>
      <div>
        {tasks.map((t) => (
          <div
            className="smlee-block-checklist-task"
            key={t.id}
            data-done={t.done}
          >
            <Checkbox
              label={t.title}
              checked={t.done}
              disabled={!!busy}
              onChange={(v) => void change(t.id, v)}
            />
            <ActionButton
              variant="plain"
              type="button"
              disabled={!!busy}
              onClick={() => onOpen(t.id)}
            >
              {t.done ? "다시 열기" : "열기"}
            </ActionButton>
            {error === t.id && (
              <p role="alert" className="smlee-error">
                상태를 바꾸지 못했어요. 다시 눌러 주세요.
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
