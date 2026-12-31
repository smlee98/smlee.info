"use client"

import { useId, useRef, useState } from "react"
import { LockKeyhole } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"

import type { ReauthFlowProps } from "./props"

import "./style.css"

export function ReauthFlow({
  actionName,
  draftName,
  onConfirm,
  onCancel,
}: ReauthFlowProps) {
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")
  const field = useRef<HTMLInputElement>(null)
  const id = useId()
  async function verify() {
    if (!password || pending) return
    setPending(true)
    setError("")
    try {
      await onConfirm(password)
    } catch {
      setPassword("")
      setError("비밀번호를 확인하고 다시 입력해 주세요.")
      field.current?.focus()
    } finally {
      setPending(false)
    }
  }
  return (
    <section
      className="smlee-block-reauth"
      aria-labelledby={id}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !pending) onCancel()
      }}
    >
      <div className="smlee-block-reauth-name">
        <LockKeyhole aria-hidden size={24} />
        <h2 id={id}>{actionName} 전 확인</h2>
      </div>
      <p>
        <strong>{draftName}</strong>에 작성한 내용은 그대로 남아요.
      </p>
      <form
        className="smlee-stack"
        onSubmit={(e) => {
          e.preventDefault()
          void verify()
        }}
      >
        <Label className="smlee-label" htmlFor={id + "password"}>
          현재 비밀번호
        </Label>
        <TextInput
          id={id + "password"}
          autoComplete="current-password"
          ref={field}
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            setError("")
          }}
          readOnly={pending}
          aria-invalid={!!error}
          aria-describedby={error ? id + "error" : undefined}
        />
        {error && (
          <p id={id + "error"} role="alert" className="smlee-error">
            {error}
          </p>
        )}
        <div className="smlee-block-reauth-controls">
          <ActionButton
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={pending}
          >
            편집으로 돌아가기
          </ActionButton>
          <ActionButton type="submit" disabled={!password || pending}>
            {pending ? "확인 중" : "계속하기"}
          </ActionButton>
        </div>
      </form>
    </section>
  )
}
