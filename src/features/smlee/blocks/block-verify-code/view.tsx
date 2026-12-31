"use client"

import { useEffect, useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { InputOTP } from "@/features/smlee/components/input-otp"

import type { VerifyCodeFlowProps } from "./props"

import "./style.css"

export function VerifyCodeFlow({
  recipient,
  length,
  expiresAt,
  onVerify,
  onResend,
}: VerifyCodeFlowProps) {
  const [until, setUntil] = useState(expiresAt)
  const [now, setNow] = useState(() => Date.now())
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const remaining = Math.max(0, Math.ceil((until - now) / 1000))
  async function verify() {
    if (busy || Date.now() >= until || code.length !== length) return
    setBusy(true)
    setError("")
    try {
      await onVerify(code)
      setDone(true)
    } catch {
      setError("번호가 맞지 않아요. 받은 코드를 다시 확인해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  async function resend() {
    if (busy) return
    setBusy(true)
    setError("")
    try {
      setUntil(await onResend())
      setCode("")
      setNow(Date.now())
    } catch {
      setError("새 코드를 보내지 못했어요. 잠시 뒤 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-verify-code">
      <header>
        <h2>{done ? "인증이 끝났어요" : "이메일 인증"}</h2>
        <p className="smlee-muted">
          <strong>{recipient}</strong>로 보낸 번호를 입력해 주세요.
        </p>
      </header>
      {done ? (
        <p role="status">이 주소로 알림을 받을 수 있어요.</p>
      ) : (
        <>
          <InputOTP
            value={code}
            length={length}
            onChange={(v) => {
              setCode(v)
              setError("")
            }}
            onComplete={setCode}
            disabled={busy || !remaining}
            error={error || undefined}
          />
          <div className="smlee-block-verify-code-time">
            <span
              role="timer"
              aria-label="인증 유효 시간"
              className={remaining < 30 ? "smlee-block-verify-code-soon" : ""}
            >
              {remaining
                ? String(Math.floor(remaining / 60)).padStart(2, "0") +
                  ":" +
                  String(remaining % 60).padStart(2, "0") +
                  " 남음"
                : "코드 만료"}
            </span>
            <ActionButton
              variant="plain"
              type="button"
              disabled={busy}
              onClick={() => void resend()}
            >
              코드 다시 받기
            </ActionButton>
          </div>
          {!remaining && <p role="status">새 코드를 요청해 주세요.</p>}
          <Button
            label={busy ? "확인 중" : "인증하기"}
            disabled={busy || !remaining || code.length !== length}
            onPress={verify}
          />
        </>
      )}
    </section>
  )
}
