"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Meter } from "@/components/ui/progress"

export type SignInCredentials = { email: string; password: string }
type SignInProps = {
  onSignIn?: (credentials: SignInCredentials) => void | Promise<void>
}

const demo = { email: "studio@example.com", password: "studio-demo" }
const empty = { email: "", password: "" }

export default function Example({
  onSignIn,
  entry,
  ...recovery
}: SignInProps & RecoveryProps & { entry?: "reset-password" } = {}) {
  const [recover, setRecover] = useState(Boolean(entry))
  const id = useId()
  const email = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const { pending, run } = useSingleRequest()
  const [values, setValues] = useState<SignInCredentials>(empty)
  const [error, setError] = useState<{
    field: keyof SignInCredentials | "form"
    text: string
  }>()
  const [showPassword, setShowPassword] = useState(false)
  const [state, setState] = useState<"idle" | "success">("idle")

  useStepFocus(
    recover ? "recovery" : state,
    recover ? title : state === "success" ? title : email
  )

  function edit(field: keyof SignInCredentials, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    if (error?.field === field || error?.field === "form") setError(undefined)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (!email.current?.validity.valid) {
      setError({
        field: "email",
        text: values.email.trim()
          ? "이메일 주소를 확인해 주세요."
          : "이메일을 입력해 주세요.",
      })
      email.current?.focus()
      return
    }
    if (!values.password) {
      setError({ field: "password", text: "비밀번호를 입력해 주세요." })
      password.current?.focus()
      return
    }
    setError(undefined)
    const result = await run(() =>
      onSignIn?.({ email: values.email.trim(), password: values.password })
    )
    if (!result) return
    if (result.ok) {
      setValues(empty)
      setShowPassword(false)
      setState("success")
    } else {
      setError({
        field: "form",
        text: "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.",
      })
    }
  }

  if (recover)
    return (
      <Recovery
        {...recovery}
        initialEmail={values.email}
        returnToLogin={(value) => {
          setValues({ email: value, password: "" })
          setRecover(false)
          setShowPassword(false)
          setError(undefined)
        }}
      />
    )
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="sign-in"
      className="mx-auto w-full max-w-[24rem] min-w-0 px-2 py-5 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <div className="grid gap-2">
        <h3
          id={id + "-title"}
          ref={title}
          tabIndex={state === "success" ? -1 : undefined}
          className="text-[24px]/8 font-semibold tracking-tight break-keep"
        >
          {state === "success"
            ? onSignIn
              ? "로그인했어요"
              : "예제 로그인을 마쳤어요"
            : "작업실에 로그인"}
        </h3>
        <p className="text-sm/5 break-keep text-muted-foreground">
          {state === "success"
            ? onSignIn
              ? "이제 작업실을 이용할 수 있어요."
              : "실제 계정에 연결하지 않았어요."
            : "가입한 이메일과 비밀번호로 들어가요."}
        </p>
      </div>
      {state === "idle" && !onSignIn && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-medium">Studio 작업실</span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={pending}
            className="px-2 text-(--ui-secondary-fg,var(--primary))"
            onClick={() => {
              setValues(demo)
              setError(undefined)
              email.current?.focus()
            }}
          >
            예제 정보 채우기
          </Button>
        </div>
      )}
      {state === "success" ? (
        <Button
          className="mt-5"
          variant="secondary"
          onClick={() => setState("idle")}
        >
          다시 입력하기
        </Button>
      ) : (
        <form
          noValidate
          autoComplete={onSignIn ? undefined : "off"}
          aria-busy={pending}
          className="mt-4 grid gap-3"
          onSubmit={submit}
          onKeyDown={(event) => {
            if (event.key === "Enter" && event.nativeEvent.isComposing)
              event.preventDefault()
          }}
        >
          <div className="grid gap-3">
            <div className="grid gap-1.5">
              <label htmlFor={id + "-email"} className="text-sm font-medium">
                이메일
              </label>
              <Input
                id={id + "-email"}
                ref={email}
                type="email"
                required
                disabled={pending}
                autoComplete={onSignIn ? "username" : "off"}
                className="text-base font-medium"
                placeholder="name@example.com"
                value={values.email}
                onChange={(event) => edit("email", event.currentTarget.value)}
                aria-invalid={error?.field === "email"}
                aria-describedby={
                  error?.field === "email" ? id + "-error" : undefined
                }
              />
              {error?.field === "email" && (
                <p
                  id={id + "-error"}
                  role="alert"
                  className="text-xs text-[var(--ui-error-text,var(--destructive))]"
                >
                  {error.text}
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <label htmlFor={id + "-password"} className="text-sm font-medium">
                비밀번호
              </label>
              <div className="relative">
                <Input
                  id={id + "-password"}
                  ref={password}
                  type={showPassword ? "text" : "password"}
                  required
                  disabled={pending}
                  autoComplete={onSignIn ? "current-password" : "off"}
                  placeholder="비밀번호"
                  value={values.password}
                  className="pe-11"
                  onChange={(event) =>
                    edit("password", event.currentTarget.value)
                  }
                  aria-invalid={error?.field === "password"}
                  aria-describedby={
                    error?.field === "password" ? id + "-error" : undefined
                  }
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  disabled={pending}
                  aria-label={
                    showPassword ? "비밀번호 숨기기" : "비밀번호 보기"
                  }
                  aria-controls={id + "-password"}
                  className="absolute end-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword((previous) => !previous)}
                >
                  {showPassword ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                </Button>
              </div>
              {error?.field === "password" && (
                <p
                  id={id + "-error"}
                  role="alert"
                  className="text-xs text-[var(--ui-error-text,var(--destructive))]"
                >
                  {error.text}
                </p>
              )}
            </div>
          </div>{" "}
          {error?.field === "form" && (
            <p
              role="alert"
              className="text-xs text-[var(--ui-error-text,var(--destructive))]"
            >
              {error.text}
            </p>
          )}
          <Button
            type="button"
            disabled={pending}
            variant="ghost"
            className="justify-self-end text-(--ui-action,var(--primary)) underline underline-offset-4"
            onClick={() => setRecover(true)}
          >
            비밀번호 찾기
          </Button>
          <Button type="submit" loading={pending} className="w-full">
            로그인하기
            <ArrowRight aria-hidden />
          </Button>
          {!onSignIn && (
            <div className="text-xs text-muted-foreground">
              <p className="text-xs/5 text-muted-foreground">
                입력값은 보내지 않아요.
              </p>
            </div>
          )}
        </form>
      )}
    </section>
  )
}

export type RecoveryProps = {
  onRequest?: (email: string) => void | Promise<void>
  onReset?: (password: string) => void | Promise<void>
  initialStep?: "request" | "password"
  onSignIn?: () => void
}
type Step = "request" | "sent" | "password" | "done"

function Recovery({
  onRequest,
  onReset,
  initialStep = "request",
  onSignIn,
  initialEmail,
  returnToLogin,
}: RecoveryProps & {
  initialEmail: string
  returnToLogin: (email: string) => void
}) {
  const id = useId()
  const [step, setStep] = useState<Step>(initialStep)
  const [email, setEmail] = useState(initialEmail)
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
      className="mx-auto w-full max-w-[24rem] min-w-0 px-2 py-5 [&_button]:min-h-11 [&_input]:min-h-11"
    >
      <h3
        id={id + "-heading"}
        ref={heading}
        tabIndex={-1}
        className="text-xl/7 font-semibold tracking-tight break-keep"
      >
        {titles[step]}
      </h3>
      {email && (
        <p className="mt-4 text-xl font-medium break-all text-primary">
          {email}
        </p>
      )}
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
        onSignIn || initialEmail ? (
          <Button
            className="mt-5"
            onClick={() => {
              onSignIn?.()
              returnToLogin(email)
            }}
          >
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
      {(step !== "done" || (!onSignIn && !initialEmail)) && (
        <Button
          variant="ghost"
          className="mt-3"
          disabled={pending}
          onClick={() => returnToLogin(email)}
        >
          로그인으로 돌아가기
        </Button>
      )}
    </section>
  )
}
