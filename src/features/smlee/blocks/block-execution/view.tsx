"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { RadioGroup } from "@/features/smlee/components/radio-group"

import type { ExecutionFlowProps } from "./props"

import "./style.css"

export function ExecutionFlow({
  request,
  history,
  onStatus,
  onApprove,
  onSkip,
}: ExecutionFlowProps) {
  const [scope, setScope] = useState(request.scopes[0] ?? "")
  const [busy, setBusy] = useState("")
  const [result, setResult] = useState("")
  const [historyResult, setHistoryResult] = useState("")
  const [error, setError] = useState("")
  const [active, setActive] = useState("")
  const [approved, setApproved] = useState(false)
  const [failed, setFailed] = useState(false)
  async function check(id: string) {
    if (busy) return
    setBusy(id)
    setActive(id)
    setError("")
    try {
      const state = await onStatus(id)
      setHistoryResult(state)
      if (id === request.id && state === "완료") setApproved(true)
    } catch {
      setError("작업 상태를 확인하지 못했어요. 다시 조회해 주세요.")
    } finally {
      setBusy("")
    }
  }
  async function run() {
    if (busy || !scope || approved) return
    setBusy(request.id)
    setError("")
    setActive(request.id)
    try {
      if (failed && (await onStatus(request.id)) === "완료") {
        setApproved(true)
        setResult("이미 실행된 요청이에요.")
        return
      }
      await onApprove(request.id, scope)
      setApproved(true)
      setResult(scope + "에 전달했어요.")
    } catch {
      setFailed(true)
      setError("실행을 확인하지 못했어요. 같은 요청으로 다시 시도해 주세요.")
    } finally {
      setBusy("")
    }
  }
  return (
    <section className="smlee-block-execution">
      <div className="smlee-block-execution-request">
        <h2>{request.title}</h2>
        <p>{request.preview}</p>
        <RadioGroup
          label="전달 범위"
          options={request.scopes.map((id) => ({
            id,
            label: id,
            disabled: !!busy || approved || failed,
          }))}
          value={scope}
          onChange={setScope}
        />
        {approved ? (
          <p role="status">{result}</p>
        ) : (
          <div className="smlee-row">
            <ActionButton
              disabled={!!busy}
              variant="secondary"
              onClick={() => {
                onSkip(request.id)
                setApproved(true)
                setResult("내용을 보내지 않았어요.")
              }}
            >
              건너뛰기
            </ActionButton>
            <Button
              label={failed ? "다시 시도" : "승인하고 보내기"}
              disabled={!!busy || !scope}
              onPress={run}
            />
          </div>
        )}
        {active === request.id && error && (
          <p role="alert" className="smlee-error">
            {error}
          </p>
        )}
      </div>
      <div className="smlee-stack">
        <h3>실행 기록</h3>
        {history.map((row) => (
          <div key={row.id} className="smlee-block-execution-log">
            <strong>{row.summary}</strong>
            <ActionButton
              variant="secondary"
              disabled={!!busy}
              onClick={() => void check(row.id)}
            >
              {row.retryable ? "재시도 확인" : "상태 확인"}
            </ActionButton>
            {active === row.id && <p role="status">{error || historyResult}</p>}
          </div>
        ))}
      </div>
    </section>
  )
}
