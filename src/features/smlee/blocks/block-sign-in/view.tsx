"use client"

import { useId, useRef, useState } from "react"
import { Eye, EyeOff } from "lucide-react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"

import type { SignInFlowProps } from "./props"

import "./style.css"

export function SignInFlow({
  destination,
  onSignIn,
  onReset,
  onReplace,
}: SignInFlowProps) {
  const [stage, setStage] = useState<
    "login" | "request" | "sent" | "replace" | "done"
  >("login")
  const [email, setEmail] = useState("")
  const [secret, setSecret] = useState("")
  const [repeat, setRepeat] = useState("")
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const heading = useRef<HTMLHeadingElement>(null)
  const address = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)
  const confirm = useRef<HTMLInputElement>(null)
  const prefix = useId()
  function go(next: typeof stage) {
    setError("")
    setSecret("")
    setRepeat("")
    setVisible(false)
    setStage(next)
    heading.current?.focus()
  }
  async function submit() {
    if (busy) return
    if (stage === "replace" && secret !== repeat) {
      setError("두 비밀번호를 같게 입력해 주세요.")
      confirm.current?.focus()
      return
    }
    if (stage !== "replace" && !/^\S+@\S+\.\S+$/.test(email)) {
      setError("메일 주소를 확인해 주세요.")
      address.current?.focus()
      return
    }
    if (stage !== "request" && secret.length < 8) {
      setError("비밀번호를 8자 이상 입력해 주세요.")
      password.current?.focus()
      return
    }
    setBusy(true)
    setError("")
    try {
      if (stage === "login") {
        await onSignIn(email.trim(), secret)
        go("done")
      }
      if (stage === "request") {
        await onReset(email.trim())
        go("sent")
      }
      if (stage === "replace") {
        await onReplace(secret, repeat)
        go("login")
      }
    } catch {
      setError(
        stage === "replace"
          ? "링크가 만료됐어요. 새 링크를 요청해 주세요."
          : stage === "request"
            ? "안내를 보내지 못했어요. 주소를 확인하고 다시 시도해 주세요."
            : "이메일과 비밀번호를 확인해 주세요."
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-sign-in">
      <div className="smlee-block-sign-in-return">
        <svg aria-hidden="true" viewBox="0 0 60 60" width="56" height="56">
          <rect
            x="2"
            y="2"
            width="56"
            height="56"
            rx="17"
            fill="var(--smlee-action-selected)"
          />
          <path d="M29 10 15 33h14z" fill="var(--smlee-action-primary)" />
          <path
            d="M32 16v17h13z"
            fill="var(--smlee-action-primary)"
            opacity=".58"
          />
          <path d="M12 36h36l-6 8H20Z" fill="var(--smlee-action-primary)" />
          <path
            d="M17 48q6-4 12 0t14 0"
            stroke="var(--smlee-action-primary)"
            fill="none"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
        <div>
          <h2 ref={heading} tabIndex={-1}>
            {
              {
                login: "로그인",
                request: "비밀번호 찾기",
                sent: "메일을 확인해 주세요",
                replace: "새 비밀번호",
                done: "로그인했어요",
              }[stage]
            }
          </h2>
          <p className="smlee-muted">
            {stage === "login"
              ? destination + "을 계속하려면 로그인해 주세요."
              : stage === "request"
                ? "가입한 이메일로 안내를 보내 드려요."
                : stage === "done"
                  ? destination
                  : stage === "sent"
                    ? "받은 안내를 확인해 주세요."
                    : "새 비밀번호를 두 번 입력해 주세요."}
          </p>
        </div>
      </div>
      <form
        className="smlee-stack"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
      >
        {stage === "done" ? (
          <>
            <p role="status">{destination}에 연결됐어요.</p>
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => go("login")}
            >
              다른 계정으로 로그인
            </ActionButton>
          </>
        ) : stage === "sent" ? (
          <>
            <p>{email}로 안내를 보냈어요.</p>
            <Button label="재설정 링크 열기" onPress={() => go("replace")} />
            <ActionButton
              type="button"
              variant="secondary"
              onClick={() => go("request")}
            >
              다시 받기
            </ActionButton>
          </>
        ) : (
          <>
            {stage !== "replace" && (
              <Label className="smlee-block-sign-in-field">
                이메일
                <TextInput
                  ref={address}

                  autoComplete="username"
                  inputMode="email"
                  placeholder="name@example.test"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setError("")
                  }}
                  readOnly={busy}
                />
              </Label>
            )}
            {stage !== "request" && (
              <>
                <div className="smlee-block-sign-in-field">
                  <Label htmlFor={prefix} className="smlee-label">
                    {stage === "login" ? "비밀번호" : "새 비밀번호"}
                  </Label>
                  <div className="smlee-block-sign-in-secret">
                    <TextInput
                      ref={password}
                      placeholder="8자 이상 입력해 주세요"

                      id={prefix}
                      type={visible ? "text" : "password"}
                      autoComplete={
                        stage === "replace"
                          ? "new-password"
                          : "current-password"
                      }
                      value={secret}
                      onChange={(e) => {
                        setSecret(e.target.value)
                        setError("")
                      }}
                      disabled={busy}
                      aria-describedby={error ? prefix + "error" : undefined}
                    />
                    <ActionButton
                      variant="plain"
                      type="button"
                      aria-pressed={visible}
                      aria-label={visible ? "비밀번호 숨기기" : "비밀번호 보기"}
                      onClick={() => setVisible((v) => !v)}
                    >
                      {visible ? (
                        <EyeOff size={19} aria-hidden />
                      ) : (
                        <Eye size={19} aria-hidden />
                      )}
                    </ActionButton>
                  </div>
                </div>
                {stage === "replace" && (
                  <Label className="smlee-block-sign-in-field">
                    새 비밀번호 확인
                    <TextInput
                      ref={confirm}

                      type="password"
                      autoComplete="new-password"
                      value={repeat}
                      disabled={busy}
                      onChange={(e) => {
                        setRepeat(e.target.value)
                        setError("")
                      }}
                    />
                  </Label>
                )}
              </>
            )}
            {error && (
              <p id={prefix + "error"} role="alert" className="smlee-error">
                {error}
              </p>
            )}
            <ActionButton type="submit" disabled={busy}>
              {busy
                ? "확인 중"
                : stage === "login"
                  ? "로그인"
                  : stage === "replace"
                    ? "비밀번호 바꾸기"
                    : "안내 받기"}
            </ActionButton>
            <ActionButton
              variant="plain"
              type="button"
              className="smlee-block-sign-in-link"
              disabled={busy}
              onClick={() =>
                go(
                  stage === "login" || stage === "replace" ? "request" : "login"
                )
              }
            >
              {stage === "login"
                ? "비밀번호를 잊었어요"
                : stage === "replace"
                  ? "새 링크 요청하기"
                  : "로그인으로 돌아가기"}
            </ActionButton>
          </>
        )}
      </form>
    </section>
  )
}
