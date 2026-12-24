"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { ArrowRight, Check, Eye, EyeOff, Layers3 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export type SignInCredentials = { email: string; password: string }
type SignInProps = {
  onSignIn?: (credentials: SignInCredentials) => void | Promise<void>
}

const demo = { email: "studio@example.com", password: "studio-demo" }
const empty = { email: "", password: "" }

export default function Example({ onSignIn }: SignInProps = {}) {
  const id = useId()
  const email = useRef<HTMLInputElement>(null)
  const password = useRef<HTMLInputElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const request = useRef(false)
  const [values, setValues] = useState<SignInCredentials>(empty)
  const [error, setError] = useState<{
    field: keyof SignInCredentials | "form"
    text: string
  }>()
  const [showPassword, setShowPassword] = useState(false)
  const [state, setState] = useState<"idle" | "pending" | "success">("idle")
  const pending = state === "pending"

  useLayoutEffect(() => {
    if (state === "success") title.current?.focus({ preventScroll: true })
  }, [state])

  function edit(field: keyof SignInCredentials, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }))
    if (error?.field === field || error?.field === "form") setError(undefined)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (request.current) return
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
    request.current = true
    setError(undefined)
    setState("pending")
    try {
      if (onSignIn) {
        await onSignIn({
          email: values.email.trim(),
          password: values.password,
        })
      } else {
        // The demo only validates the fields. It does not connect to an account.
        await new Promise((resolve) => setTimeout(resolve, 320))
      }
      setValues(empty)
      setShowPassword(false)
      setState("success")
    } catch {
      setError({
        field: "form",
        text: "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.",
      })
      setState("idle")
    } finally {
      request.current = false
    }
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="sign-in"
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex items-center gap-2.5">
        <div className="studio-block-icon grid">
          <Layers3 aria-hidden className="size-4.5" strokeWidth={2.1} />
        </div>
        <p className="text-sm font-semibold tracking-tight">Studio</p>
      </div>
      <div className="mt-5 space-y-1">
        <h3
          id={id + "-title"}
          ref={title}
          tabIndex={state === "success" ? -1 : undefined}
          className="text-xl/7 font-semibold tracking-tight break-keep"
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
            : "팀과 함께하던 작업을 이어가세요."}
        </p>
      </div>
      {state === "success" ? (
        <div className="mt-5 grid min-h-50 content-center justify-items-start gap-4">
          <p
            role="status"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1.5 text-sm font-medium text-emerald-800 dark:text-emerald-300"
          >
            <Check aria-hidden className="size-4" />
            {onSignIn ? "로그인 완료" : "입력 확인 완료"}
          </p>
          <Button
            variant="secondary"
            onClick={() => {
              setState("idle")
              requestAnimationFrame(() => email.current?.focus())
            }}
          >
            다시 입력하기
          </Button>
        </div>
      ) : (
        <form
          noValidate
          autoComplete={onSignIn ? undefined : "off"}
          aria-busy={pending}
          className="mt-5 grid gap-3.5"
          onSubmit={submit}
          onKeyDown={(event) => {
            if (event.key === "Enter" && event.nativeEvent.isComposing)
              event.preventDefault()
          }}
        >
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
                className="text-xs text-destructive"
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
                aria-label={showPassword ? "비밀번호 숨기기" : "비밀번호 보기"}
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
                className="text-xs text-destructive"
              >
                {error.text}
              </p>
            )}
          </div>
          {error?.field === "form" && (
            <p role="alert" className="text-xs text-destructive">
              {error.text}
            </p>
          )}
          <Button type="submit" loading={pending} className="mt-0.5 w-full">
            로그인하기
            <ArrowRight aria-hidden />
          </Button>
          {!onSignIn && (
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 border-t border-border/60 pt-1.5">
              <p className="text-xs/5 text-muted-foreground">
                입력값은 보내지 않아요.
              </p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={pending}
                className="-me-2 px-2 text-(--ui-secondary-fg,var(--primary))"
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
        </form>
      )}
    </section>
  )
}
