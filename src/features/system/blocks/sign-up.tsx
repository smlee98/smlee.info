"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { ArrowRight, Eye, EyeOff } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

type SignUpValues = {
  name: string
  email: string
  password: string
  acceptsUpdates: boolean
}
type Props = { onSignUp?: (values: SignUpValues) => void | Promise<void> }
type Issue = {
  field: "name" | "email" | "password" | "terms" | "form"
  message: string
}

export default function Example({ onSignUp }: Props = {}) {
  const id = useId()
  const [name, setName] = useState("")
  const nameInput = useRef<HTMLInputElement>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [terms, setTerms] = useState(false)
  const [updates, setUpdates] = useState(false)
  const [revealed, reveal] = useState(false)
  const [error, setError] = useState<Issue>()
  const { pending, run } = useSingleRequest()
  const [complete, setComplete] = useState(false)
  const emailInput = useRef<HTMLInputElement>(null)
  const passwordInput = useRef<HTMLInputElement>(null)
  const termsInput = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  useStepFocus(complete, complete ? heading : nameInput)

  function edit(field: Issue["field"]) {
    if (error?.field === field || error?.field === "form") setError(undefined)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (pending) return
    const issues = [
      {
        field: "name" as const,
        valid: Boolean(name.trim()),
        input: nameInput,
        message: "이름을 입력해 주세요.",
      },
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

    setError(undefined)
    const result = await run(() =>
      onSignUp?.({
        name: name.trim(),
        email: email.trim(),
        password,
        acceptsUpdates: updates,
      })
    )
    if (!result) return
    if (result.ok) {
      setPassword("")
      reveal(false)
      setComplete(true)
    } else {
      setError({
        field: "form",
        message: "가입하지 못했어요. 잠시 후 다시 시도해 주세요.",
      })
    }
  }

  return (
    <section
      data-block-preview="sign-up"
      aria-labelledby={id + "-title"}
      className="mx-auto w-full max-w-[30rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_form]:gap-4 [&_input:not([type=checkbox])]:min-h-11"
    >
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
        <Button
          className="mt-5"
          variant="secondary"
          onClick={() => {
            setComplete(false)
            setName("")
            setEmail("")
            setTerms(false)
            setUpdates(false)
          }}
        >
          다시 입력하기
        </Button>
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
          <div className="grid gap-2">
            <label htmlFor={id + "-name"}>이름</label>
            <Input
              id={id + "-name"}
              ref={nameInput}
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                edit("name")
              }}
              disabled={pending}
              aria-invalid={error?.field === "name"}
            />
            {error?.field === "name" && (
              <FieldError>{error.message}</FieldError>
            )}
          </div>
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
            <details className="border-y border-border py-1">
              <summary className="flex min-h-11 cursor-pointer items-center text-primary">
                이용약관 읽기
              </summary>
              <div
                className="max-h-44 overflow-y-auto py-2 text-sm/6"
                tabIndex={0}
              >
                <h4 className="font-semibold">작업실 이용</h4>
                <p>
                  작업실에서 문서를 작성하고 팀원과 공유할 수 있어요. 초대받은
                  사람에게만 문서가 보여요. 공유 권한은 문서마다 바꿀 수 있어요.
                </p>
                <h4 className="mt-3 font-semibold">계정 보호</h4>
                <p>
                  비밀번호는 다른 사람과 공유하지 마세요. 낯선 기기가 보이면
                  로그인 기기에서 연결을 끊어 주세요.
                </p>
                <h4 className="mt-3 font-semibold">계정 삭제</h4>
                <p>
                  계정을 삭제하기 전에 필요한 문서를 내려받아 주세요. 함께 쓰는
                  작업실은 다른 팀원에게 소유권을 넘길 수 있어요.
                </p>
              </div>
            </details>
            <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[13px] font-medium">
              <Checkbox
                ref={termsInput}
                checked={terms}
                required
                aria-required="true"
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
                <span className="ms-0.5 text-xs font-semibold text-[var(--ui-secondary-fg,var(--foreground))]">
                  (필수)
                </span>
              </span>
            </label>
            {error?.field === "terms" && (
              <FieldError className="ps-7 pb-2" id={id + "-terms-error"}>
                {error.message}
              </FieldError>
            )}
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
