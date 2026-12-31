"use client"

import { useId, useState } from "react"
import { ChevronRight, Eye, EyeOff } from "lucide-react"

import { ActionButton } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Field, Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"

import type { SignUpFlowProps } from "./props"

import "./style.css"

export function SignUpFlow({ terms, onJoin, onRead }: SignUpFlowProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [accepted, setAccepted] = useState<string[]>([])
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")
  const id = useId()
  const [visible, show] = useState(false)
  const required = terms.filter((t) => t.required)
  const all = terms.length > 0 && terms.every((t) => accepted.includes(t.id))
  const valid = required.every((t) => accepted.includes(t.id))
  async function join() {
    if (pending) return
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("이메일 형식을 확인해 주세요.")
      return
    }
    if (password.length < 8) {
      setError("비밀번호를 8자 이상 입력해 주세요.")
      return
    }
    if (!valid) {
      setError("필수 약관을 확인하고 동의해 주세요.")
      return
    }
    setPending(true)
    setError("")
    try {
      await onJoin(email, password, accepted)
      setDone(true)
      setPassword("")
    } catch {
      setError("가입을 완료하지 못했어요. 입력한 정보를 확인해 주세요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-sign-up">
      <header>
        <h2>{done ? "계정이 준비됐어요" : "새 계정 만들기"}</h2>
        {!done && (
          <p className="smlee-muted">이메일로 가입하고 모임을 시작해요.</p>
        )}
      </header>
      {done ? (
        <p role="status">
          {email}로 가입했어요. 동의한 약관은 {accepted.length}개예요.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void join()
          }}
        >
          <div className="smlee-stack">
            <Label className="smlee-block-sign-up-field">
              이메일
              <TextInput
                autoComplete="username"
                inputMode="email"
                value={email}
                placeholder="name@example.test"
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError("")
                }}
                readOnly={pending}
              />
            </Label>
            <div className="smlee-block-sign-up-field">
              <Label htmlFor={id} className="smlee-label">
                비밀번호
              </Label>
              <div className="smlee-block-sign-up-secret">
                <TextInput
                  id={id}
                  placeholder="8자 이상 입력해 주세요"
                  autoComplete="new-password"
                  type={visible ? "text" : "password"}
                  value={password}
                  disabled={pending}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <ActionButton
                  variant="plain"
                  type="button"
                  disabled={pending}
                  aria-label={visible ? "비밀번호 숨기기" : "비밀번호 보기"}
                  aria-pressed={visible}
                  onClick={() => show(!visible)}
                >
                  {visible ? <EyeOff size={19} /> : <Eye size={19} />}
                </ActionButton>
              </div>
              {password.length >= 8 && (
                <p className="smlee-block-sign-up-valid" role="status">
                  8자 이상 입력했어요.
                </p>
              )}
            </div>
          </div>
          <div className="smlee-block-sign-up-terms">
            <Checkbox
              label="전체 동의"
              checked={all}
              mixed={!all && accepted.length > 0}
              disabled={pending}
              onChange={(v) => setAccepted(v ? terms.map((t) => t.id) : [])}
            />
            {[true, false].map(
              (required) =>
                terms.some((t) => t.required === required) && (
                  <Field
                    key={String(required)}
                    data-required={required}
                    legend={required ? "필수 약관" : "선택 동의"}
                  >
                    {terms
                      .filter((t) => t.required === required)
                      .map((t) => (
                        <div key={t.id} className="smlee-block-sign-up-term">
                          <Checkbox
                            requirement={t.required ? "required" : "optional"}
                            label={t.label}
                            checked={accepted.includes(t.id)}
                            disabled={pending}
                            onChange={(v) =>
                              setAccepted((prev) =>
                                v
                                  ? [...prev, t.id]
                                  : prev.filter((x) => x !== t.id)
                              )
                            }
                          />
                          <ActionButton
                            variant="plain"
                            type="button"
                            aria-label={t.label + " 읽기"}
                            onClick={() => onRead(t.id)}
                          >
                            <ChevronRight aria-hidden size={18} />
                          </ActionButton>
                        </div>
                      ))}
                  </Field>
                )
            )}
          </div>
          {error && (
            <p role="alert" className="smlee-error">
              {error}
            </p>
          )}
          <ActionButton type="submit" disabled={pending}>
            {pending ? "가입 중" : "가입하기"}
          </ActionButton>
        </form>
      )}
    </section>
  )
}
