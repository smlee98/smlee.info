"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Check, KeyRound } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Meter } from "@/components/ui/progress"

type Props = {
  onRequest?: (email: string) => void | Promise<void>
  onReset?: (password: string) => void | Promise<void>
  initialStep?: "request" | "password"
  onSignIn?: () => void
}
type Step = "request" | "sent" | "password" | "done"

export default function Example({
  onRequest,
  onReset,
  initialStep = "request",
  onSignIn,
}: Props = {}) {
  const id = useId()
  const [step, setStep] = useState<Step>(initialStep)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [error, setError] = useState<{
    field: "first" | "confirmation" | "form"
    message: string
  }>()
  const { pending, run } = useSingleRequest()
  const heading = useRef<HTMLHeadingElement>(null)
  const first = useRef<HTMLInputElement>(null)
  const last = useRef<HTMLInputElement>(null)
  useStepFocus(step, heading)
  const meetsLength = password.length >= 8
  const matches = confirmation.length > 0 && password === confirmation
  const changing = step === "password"
  // An illustrative composition indicator, not a password policy.
  const kinds = [/\p{L}/u, /\p{N}/u, /[^\p{L}\p{N}\s]/u].filter((p) =>
    p.test(password)
  ).length
  const strength = !password
    ? 0
    : !meetsLength || kinds < 2
      ? 1
      : password.length < 12 || kinds < 3
        ? 2
        : 3
  const strengthLabel = ["입력 전", "낮음", "보통", "높음"][strength]

  function go(next: Step) {
    setStep(next)
    setError(undefined)
    setPassword("")
    setConfirmation("")
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    if (!(changing ? meetsLength : first.current?.validity.valid)) {
      setError({
        field: "first",
        message: changing
          ? "8자 이상으로 새 비밀번호를 정해 주세요."
          : "이메일 주소를 확인해 주세요.",
      })
      first.current?.focus()
      return
    }
    if (changing && !matches) {
      setError({
        field: "confirmation",
        message: "두 비밀번호가 일치하지 않아요.",
      })
      last.current?.focus()
      return
    }

    setError(undefined)
    const result = await run(() =>
      changing ? onReset?.(password) : onRequest?.(email.trim())
    )
    if (!result) return
    if (result.ok) {
      go(changing ? "done" : "sent")
    } else {
      setError({
        field: "form",
        message: changing
          ? "변경하지 못했어요. 잠시 후 다시 시도해 주세요."
          : "요청을 보내지 못했어요. 잠시 후 다시 시도해 주세요.",
      })
    }
  }

  const titles = {
    request: "비밀번호가 기억나지 않나요?",
    sent: "이메일을 확인해 주세요",
    password: "새 비밀번호를 정해 주세요",
    done: "비밀번호 설정을 마쳤어요",
  }
  const copy = {
    request: "가입할 때 쓴 이메일로 재설정 방법을 받아요.",
    sent: onRequest
      ? "가입한 이메일이라면 재설정 안내가 도착해요."
      : "실제 이메일은 보내지 않았어요. 예제로 비밀번호 설정을 이어갈 수 있어요.",
    password: "새 비밀번호와 확인 값을 입력해 주세요.",
    done: onReset
      ? "이제 새 비밀번호로 로그인할 수 있어요."
      : "예제 비밀번호만 확인했어요. 실제 계정 정보는 바뀌지 않았어요.",
  }

  return (
    <section
      aria-labelledby={id + "-heading"}
      data-block-preview="reset-password"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="studio-block-icon grid">
          {step === "done" ? (
            <Check aria-hidden className="size-4.5" strokeWidth={2.5} />
          ) : (
            <KeyRound aria-hidden className="size-4.5" />
          )}
        </div>
        <p className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          {step === "request" || step === "sent" ? "1 / 2" : "2 / 2"}
        </p>
      </div>
      <h3
        id={id + "-heading"}
        ref={heading}
        tabIndex={-1}
        className="text-xl/7 font-semibold tracking-tight break-keep"
      >
        {titles[step]}
      </h3>
      <p className="mt-1 text-sm/5 break-keep text-muted-foreground">
        {copy[step]}
      </p>
      {step === "sent" ? (
        <div className="mt-5 grid gap-2.5">
          {!onRequest && (
            <Button onClick={() => go("password")}>
              예제에서 설정하기 <ArrowRight aria-hidden />
            </Button>
          )}
          <Button variant="ghost" onClick={() => go("request")}>
            <ArrowLeft aria-hidden /> 이메일 다시 입력하기
          </Button>
        </div>
      ) : step === "done" ? (
        onSignIn ? (
          <Button className="mt-5" onClick={onSignIn}>
            로그인으로 돌아가기
          </Button>
        ) : !onReset ? (
          <Button
            className="mt-5"
            variant="secondary"
            onClick={() => go("request")}
          >
            처음부터 다시 해보기
          </Button>
        ) : null
      ) : (
        <form
          className="mt-5 grid gap-3.5"
          noValidate
          autoComplete={onReset || onRequest ? undefined : "off"}
          onSubmit={submit}
          aria-busy={pending}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.nativeEvent.isComposing)
              e.preventDefault()
          }}
        >
          <div className="grid gap-1.5">
            <label htmlFor={id + "-first"} className="text-sm font-medium">
              {changing ? "새 비밀번호" : "이메일"}
            </label>
            <Input
              key={step}
              id={id + "-first"}
              ref={first}
              type={changing ? "password" : "email"}
              required
              disabled={pending}
              autoComplete={
                changing
                  ? onReset
                    ? "new-password"
                    : "off"
                  : onRequest
                    ? "email"
                    : "off"
              }
              placeholder={changing ? undefined : "name@example.com"}
              value={changing ? password : email}
              aria-invalid={error?.field === "first"}
              aria-describedby={
                error?.field === "first" ? id + "-first-error" : undefined
              }
              onChange={(e) => {
                const next = e.currentTarget.value
                if (changing) setPassword(next)
                else setEmail(next)
                if (error?.field !== "confirmation" || next === confirmation)
                  setError(undefined)
              }}
            />
            {error?.field === "first" && (
              <FieldError id={id + "-first-error"}>{error.message}</FieldError>
            )}
          </div>
          {changing && (
            <>
              <div className="grid gap-1.5">
                <label htmlFor={id + "-last"} className="text-sm font-medium">
                  새 비밀번호 확인
                </label>
                <Input
                  id={id + "-last"}
                  ref={last}
                  type="password"
                  required
                  disabled={pending}
                  autoComplete={onReset ? "new-password" : "off"}
                  value={confirmation}
                  aria-invalid={error?.field === "confirmation"}
                  aria-describedby={
                    error?.field === "confirmation"
                      ? id + "-last-error"
                      : undefined
                  }
                  onChange={(e) => {
                    setConfirmation(e.currentTarget.value)
                    if (
                      error?.field === "form" ||
                      (error?.field === "confirmation" &&
                        e.currentTarget.value === password)
                    )
                      setError(undefined)
                  }}
                />
                {error?.field === "confirmation" && (
                  <FieldError id={id + "-last-error"}>
                    {error.message}
                  </FieldError>
                )}
              </div>
              <div className="grid gap-2 rounded-[14px] bg-muted/60 p-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span>
                    비밀번호 강도{" "}
                    <span className="text-muted-foreground">(예시)</span>
                  </span>
                  <strong className="font-medium">{strengthLabel}</strong>
                </div>
                <Meter
                  aria-label="비밀번호 강도 예시"
                  aria-valuetext={strengthLabel}
                  className="h-1.5"
                  min={0}
                  max={3}
                  value={strength}
                />
                <ul
                  aria-label="저장에 필요한 조건"
                  className="space-y-1 border-t border-border/60 pt-2 text-xs text-muted-foreground"
                >
                  {[
                    [meetsLength, "8자 이상 입력"],
                    [matches, "두 칸에 같은 비밀번호 입력"],
                  ].map(([met, label]) => (
                    <li key={String(label)} className="flex items-center gap-2">
                      <span className="sr-only">
                        {met ? "충족:" : "미충족:"}
                      </span>
                      {met ? (
                        <Check
                          className="size-3.5 text-(--ui-secondary-fg,var(--foreground))"
                          aria-hidden
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="ms-px size-3 rounded-full border border-current opacity-55"
                        />
                      )}
                      {label}
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
          {error?.field === "form" && <FieldError>{error.message}</FieldError>}
          <Button type="submit" disabled={pending}>
            {pending
              ? "처리하는 중…"
              : changing
                ? "비밀번호 바꾸기"
                : "재설정 요청하기"}{" "}
            <ArrowRight aria-hidden />
          </Button>
          {!onRequest && !onReset && (
            <p className="text-xs text-muted-foreground">
              입력값은 보내지 않아요.
            </p>
          )}
        </form>
      )}
    </section>
  )
}
