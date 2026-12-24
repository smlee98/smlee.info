"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { ArrowRight, Check, Eye, EyeOff, UsersRound } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type SignUpValues = { email: string; password: string; acceptsUpdates: boolean }
type Props = { onSignUp?: (values: SignUpValues) => void | Promise<void> }
type Issue = { field: "email" | "password" | "terms" | "form"; message: string }

export default function Example({ onSignUp }: Props = {}) {
  const id = useId()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [terms, setTerms] = useState(false)
  const [updates, setUpdates] = useState(false)
  const [revealed, reveal] = useState(false)
  const [error, setError] = useState<Issue>()
  const [pending, setPending] = useState(false)
  const [complete, setComplete] = useState(false)
  const busy = useRef(false)
  const emailInput = useRef<HTMLInputElement>(null)
  const passwordInput = useRef<HTMLInputElement>(null)
  const termsInput = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)

  function edit(field: Issue["field"]) {
    if (error?.field === field || error?.field === "form") setError(undefined)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (busy.current) return
    const issues = [
      {
        field: "email",
        valid: emailInput.current?.validity.valid,
        message: "이메일 주소를 확인해 주세요.",
        input: emailInput,
      },
      {
        field: "password",
        valid: password.length >= 8,
        message: "비밀번호는 8자 이상으로 입력해 주세요.",
        input: passwordInput,
      },
      {
        field: "terms",
        valid: terms,
        message: "가입하려면 이용약관에 동의해 주세요.",
        input: termsInput,
      },
    ] as const
    const invalid = issues.find(({ valid }) => !valid)
    if (invalid) {
      setError(invalid)
      invalid.input.current?.focus()
      return
    }

    busy.current = true
    setPending(true)
    setError(undefined)
    try {
      await onSignUp?.({
        email: email.trim(),
        password,
        acceptsUpdates: updates,
      })
      setPassword("")
      reveal(false)
      setComplete(true)
      requestAnimationFrame(() => heading.current?.focus())
    } catch {
      setError({
        field: "form",
        message: "가입하지 못했어요. 잠시 후 다시 시도해 주세요.",
      })
    } finally {
      setPending(false)
      busy.current = false
    }
  }

  return (
    <section
      data-block-preview="sign-up"
      aria-labelledby={id + "-title"}
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="mb-4 flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <UsersRound aria-hidden className="size-4.5" />
        </span>
        <span className="text-sm font-semibold">Studio</span>
      </div>
      <h3
        id={id + "-title"}
        tabIndex={complete ? -1 : undefined}
        ref={heading}
        className="text-xl/7 font-semibold tracking-tight break-keep"
      >
        {complete ? "가입을 마쳤어요" : "계정을 만들어 볼까요?"}
      </h3>
      <p className="mt-1 text-sm/5 break-keep text-muted-foreground">
        {complete
          ? onSignUp
            ? "이제 작업실을 이용할 수 있어요."
            : "예제 정보만 확인했어요. 실제 계정은 만들지 않았어요."
          : "하나의 계정으로 여러 작업실을 이용해요."}
      </p>
      {complete ? (
        <div className="mt-5 grid min-h-52 content-center justify-items-start gap-4">
          <p
            role="status"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-800 dark:text-emerald-300"
          >
            <Check aria-hidden className="size-4" /> 가입 정보 확인 완료
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setComplete(false)
              setEmail("")
              setTerms(false)
              setUpdates(false)
              requestAnimationFrame(() => emailInput.current?.focus())
            }}
          >
            다시 입력하기
          </Button>
        </div>
      ) : (
        <form
          className="mt-5 grid gap-3.5"
          noValidate
          autoComplete={onSignUp ? undefined : "off"}
          onSubmit={submit}
          aria-busy={pending}
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.nativeEvent.isComposing)
              e.preventDefault()
          }}
        >
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor={id + "-email"}>
              이메일
            </label>
            <Input
              type="email"
              required
              id={id + "-email"}
              ref={emailInput}
              value={email}
              disabled={pending}
              autoComplete={onSignUp ? "email" : "off"}
              placeholder="name@example.com"
              aria-invalid={error?.field === "email"}
              aria-describedby={
                error?.field === "email" ? id + "-email-error" : undefined
              }
              onChange={(e) => {
                setEmail(e.currentTarget.value)
                edit("email")
              }}
            />
            {error?.field === "email" && (
              <FieldError id={id + "-email-error"}>{error.message}</FieldError>
            )}
          </div>
          <div className="grid gap-1.5">
            <label className="text-sm font-medium" htmlFor={id + "-password"}>
              비밀번호
            </label>
            <div className="relative">
              <Input
                type={revealed ? "text" : "password"}
                required
                minLength={8}
                id={id + "-password"}
                ref={passwordInput}
                value={password}
                disabled={pending}
                autoComplete={onSignUp ? "new-password" : "off"}
                className="pe-10"
                aria-invalid={error?.field === "password"}
                aria-describedby={id + "-password-help"}
                onChange={(e) => {
                  setPassword(e.currentTarget.value)
                  edit("password")
                }}
              />
              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                disabled={pending}
                aria-label={revealed ? "비밀번호 숨기기" : "비밀번호 보기"}
                className="absolute end-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                onClick={() => reveal(!revealed)}
              >
                {revealed ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
              </Button>
            </div>
            <div id={id + "-password-help"}>
              {error?.field === "password" ? (
                <FieldError>{error.message}</FieldError>
              ) : (
                <p className="text-xs text-muted-foreground">
                  8자 이상 입력해 주세요.
                </p>
              )}
            </div>
          </div>
          <fieldset className="min-w-0 rounded-[14px] border border-border/65 bg-muted/30 px-3">
            <legend className="sr-only">동의 항목</legend>
            <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-[13px] font-medium">
              <Checkbox
                ref={termsInput}
                checked={terms}
                required
                disabled={pending}
                aria-invalid={error?.field === "terms"}
                aria-describedby={
                  error?.field === "terms" ? id + "-terms-error" : undefined
                }
                onCheckedChange={(checked) => {
                  setTerms(checked === true)
                  edit("terms")
                }}
              />
              <span>
                이용약관 동의{" "}
                <span className="ms-0.5 text-xs font-normal text-muted-foreground">
                  (필수)
                </span>
              </span>
            </label>
            <label className="flex min-h-10 cursor-pointer items-center gap-2.5 border-t border-border/65 text-[13px] font-medium">
              <Checkbox
                checked={updates}
                disabled={pending}
                onCheckedChange={(checked) => setUpdates(checked === true)}
              />
              <span>
                새 소식 받기{" "}
                <span className="ms-0.5 text-xs font-normal text-muted-foreground">
                  (선택)
                </span>
              </span>
            </label>
          </fieldset>
          {error?.field === "terms" && (
            <FieldError id={id + "-terms-error"}>{error.message}</FieldError>
          )}
          {error?.field === "form" && <FieldError>{error.message}</FieldError>}
          <Button type="submit" disabled={pending}>
            {pending ? "가입하는 중…" : "가입하기"} <ArrowRight aria-hidden />
          </Button>
          {!onSignUp && (
            <p className="text-xs text-muted-foreground">
              입력값은 보내지 않아요.
            </p>
          )}
        </form>
      )}
    </section>
  )
}
