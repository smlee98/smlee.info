"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Input } from "@/features/smlee/components/input"
import { InputOTP } from "@/features/smlee/components/input-otp"

import type { ContactsFlowProps } from "./props"

import "./style.css"

export function ContactsFlow({
  addresses,
  primaryId,
  onSend,
  onVerify,
  onPrimary,
  onRemove,
}: ContactsFlowProps) {
  const [email, setEmail] = useState("")
  const [sent, setSent] = useState("")
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [active, setActive] = useState("")
  async function perform(id: string, fn: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setActive(id)
    setError("")
    try {
      await fn()
    } catch {
      setError(
        id === "code"
          ? "코드를 다시 확인하거나 새로 받아 주세요."
          : "요청을 처리하지 못했어요. 다시 시도해 주세요."
      )
    } finally {
      setBusy(false)
    }
  }
  const send = () =>
    perform("send", async () => {
      await onSend(email.trim())
      setSent(email.trim())
      setCode("")
    })
  return (
    <section className="smlee-block-contacts">
      <h2>연락처</h2>
      {addresses.map((a) => (
        <div
          className="smlee-block-contacts-entry"
          key={a.id}
          data-primary={a.id === primaryId}
        >
          <div>
            <strong>{a.email}</strong>
            <p className="smlee-caption">
              {a.id === primaryId
                ? "기본 이메일"
                : a.verified
                  ? "인증됨"
                  : "인증 필요"}
            </p>
          </div>
          {a.id !== primaryId && (
            <div className="smlee-row">
              {a.verified ? (
                <ActionButton
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void perform(a.id, () => onPrimary(a.id))}
                >
                  기본으로 지정
                </ActionButton>
              ) : (
                <ActionButton
                  variant="secondary"
                  disabled={busy}
                  onClick={() => {
                    setEmail(a.email)
                    setSent("")
                  }}
                >
                  인증하기
                </ActionButton>
              )}
              <ActionButton
                variant="plain"
                className="smlee-block-contacts-remove"
                disabled={busy}
                onClick={() => void perform(a.id, () => onRemove(a.id))}
              >
                삭제
              </ActionButton>
            </div>
          )}
          {error && active === a.id && (
            <p className="smlee-error" role="alert">
              {error}
            </p>
          )}
        </div>
      ))}
      <div className="smlee-stack">
        <Input
          label="새 이메일"
          value={email}
          onChange={(v) => {
            setEmail(v)
            setSent("")
            setCode("")
            setError("")
          }}
          readOnly={busy}
        />
        {sent && (
          <>
            <p>{sent}로 보낸 코드를 입력해 주세요.</p>
            <InputOTP
              value={code}
              length={6}
              onChange={setCode}
              onComplete={setCode}
              disabled={busy}
            />
          </>
        )}
        {error && ["send", "code"].includes(active) && (
          <p role="alert" className="smlee-error">
            {error}
          </p>
        )}
        <div className="smlee-row">
          <Button
            label={sent ? "코드 다시 받기" : "코드 받기"}
            onPress={send}
            disabled={busy || !/^\S+@\S+\.\S+$/.test(email)}
          />
          {sent && (
            <ActionButton
              variant="secondary"
              disabled={busy || code.length !== 6}
              onClick={() =>
                void perform("code", async () => {
                  await onVerify(sent, code)
                  setSent("")
                  setEmail("")
                  setCode("")
                })
              }
            >
              인증 확인
            </ActionButton>
          )}
        </div>
      </div>
    </section>
  )
}
