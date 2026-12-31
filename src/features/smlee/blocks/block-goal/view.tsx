"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Meter } from "@/features/smlee/components/meter"
import { NumberField } from "@/features/smlee/components/number-field"

import type { GoalFlowProps } from "./props"

import "./style.css"

export function GoalFlow({ actual, target, onSave }: GoalFlowProps) {
  const [goal, setGoal] = useState(target)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const valid = Number.isInteger(goal) && goal > 0
  const gap = goal - actual
  const rate = valid ? (actual / goal) * 100 : 0
  async function save() {
    if (!valid || busy) return
    setBusy(true)
    setError("")
    try {
      await onSave(goal)
    } catch {
      setError("목표를 저장하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-goal">
      <h2>가입 목표</h2>
      <div className="smlee-block-goal-overview">
        <p>
          누적 가입자 <strong>{actual.toLocaleString("ko-KR")}명</strong>
        </p>
        <p className="smlee-block-goal-rate">
          {valid
            ? rate.toLocaleString("ko-KR", { maximumFractionDigits: 1 }) + "%"
            : "계산 대기"}
        </p>
      </div>
      {valid && (
        <>
          <Meter label="목표 달성" limit={goal} value={actual} unit="명" />
          <p role="status">
            {gap > 0
              ? gap + "명 더 가입하면 목표에 도달해요."
              : gap === 0
                ? "목표를 달성했어요."
                : Math.abs(gap) + "명 초과 달성했어요."}
          </p>
        </>
      )}
      <NumberField
        label="목표 인원"
        value={goal}
        min={0}
        unit="명"
        onChange={(v) => {
          setGoal(v)
          setError("")
        }}
        showStepper
      />
      {(!valid || error) && (
        <p className="smlee-error" role="alert">
          {error || "목표 인원은 1명 이상으로 정해 주세요."}
        </p>
      )}
      <div className="smlee-row">
        <ActionButton
          variant="secondary"
          disabled={busy || goal === target}
          onClick={() => {
            setGoal(target)
            setError("")
          }}
        >
          되돌리기
        </ActionButton>
        <Button
          label="목표 저장"
          onPress={save}
          disabled={busy || !valid || goal === target}
        />
      </div>
    </section>
  )
}
