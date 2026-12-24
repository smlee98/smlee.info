"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { ArrowRight, Clock3, MailCheck, ShieldCheck } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { InputOTP } from "@/components/ui/input-otp"

type Props = {
  recipientLabel?: string
  durationSeconds?: number
  resendSeconds?: number
  onVerify?: (code: string) => void | Promise<void>
  onResend?: () => void | Promise<void>
}
const exampleCode = "128406"

export default function Example({
  recipientLabel = "st•••@example.com",
  durationSeconds = 180,
  resendSeconds = 15,
  onVerify,
  onResend,
}: Props = {}) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const busy = useRef(false)
  const [code, setCode] = useState("")
  const [time, setTime] = useState({
    remaining: durationSeconds,
    wait: resendSeconds,
  })
  const [pending, setPending] = useState<"verify" | "resend">()
  const [complete, setComplete] = useState(false)
  const [notice, setNotice] = useState("")
  const [issue, setIssue] = useState<{
    message: string
    kind: "code" | "resend"
  }>()
  const [cycle, setCycle] = useState(0)
  const expired = time.remaining === 0
  const minutes = Math.floor(time.remaining / 60)
  const seconds = String(time.remaining % 60).padStart(2, "0")

  useEffect(() => {
    if (complete) return
    const started = Date.now()
    const timer = window.setInterval(tick, 1000)
    function tick() {
      const elapsed = Math.floor((Date.now() - started) / 1000)
      if (elapsed >= Math.max(durationSeconds, resendSeconds))
        window.clearInterval(timer)
      setTime({
        remaining: Math.max(0, durationSeconds - elapsed),
        wait: Math.max(0, resendSeconds - elapsed),
      })
    }
    tick()
    return () => window.clearInterval(timer)
  }, [complete, cycle, durationSeconds, resendSeconds])

  function edit(value: string) {
    setCode(value)
    setIssue(undefined)
    setNotice("")
  }

  async function verify(event: FormEvent) {
    event.preventDefault()
    if (busy.current || expired) return
    if (code.length < 6) {
      setIssue({ kind: "code", message: "숫자 6자리를 입력해 주세요." })
      input.current?.focus()
      return
    }
    busy.current = true
    setPending("verify")
    setIssue(undefined)
    setNotice("")
    try {
      if (onVerify) await onVerify(code)
      else if (code !== exampleCode) throw new Error("Incorrect example code")
      setCode("")
      setComplete(true)
      requestAnimationFrame(() => heading.current?.focus())
    } catch {
      setIssue({
        kind: "code",
        message: "코드를 확인하지 못했어요. 다시 입력해 주세요.",
      })
      requestAnimationFrame(() => input.current?.select())
    } finally {
      busy.current = false
      setPending(undefined)
    }
  }

  async function resend() {
    if (busy.current || time.wait > 0) return
    busy.current = true
    setPending("resend")
    setIssue(undefined)
    setNotice("")
    try {
      await onResend?.()
      setCode("")
      setCycle((current) => current + 1)
      setNotice(
        onResend ? "새 코드를 보냈어요." : "예제 코드를 다시 준비했어요."
      )
      requestAnimationFrame(() => input.current?.focus())
    } catch {
      setIssue({
        kind: "resend",
        message: "코드를 다시 보내지 못했어요. 잠시 후 시도해 주세요.",
      })
    } finally {
      busy.current = false
      setPending(undefined)
    }
  }

  return (
    <section
      data-block-preview="verify-code"
      aria-labelledby={id + "-title"}
      className="studio-block studio-block-padded grid max-w-[26rem] justify-items-center text-center"
    >
      <div className="studio-block-icon mb-4 grid">
        {complete ? (
          <ShieldCheck className="size-5.5" aria-hidden />
        ) : (
          <MailCheck className="size-5.5" aria-hidden />
        )}
      </div>
      <h3
        id={id + "-title"}
        tabIndex={complete ? -1 : undefined}
        ref={heading}
        className="text-xl/7 font-semibold tracking-tight break-keep"
      >
        {complete ? "코드를 확인했어요" : "인증 코드를 입력해 주세요"}
      </h3>
      <p className="mt-1 text-sm/5 break-keep text-muted-foreground">
        {complete ? (
          "더 이상 코드를 입력하지 않아도 돼요."
        ) : (
          <>
            <span className="font-medium break-all text-foreground">
              {recipientLabel}
            </span>
            <br />
            {onVerify
              ? "이 주소로 보낸 숫자 6자리를 입력해 주세요."
              : "이 주소에 해당하는 예제 코드예요."}
          </>
        )}
      </p>
      {complete ? (
        !onVerify && (
          <Button
            className="mt-5"
            variant="secondary"
            onClick={() => {
              setComplete(false)
              setCycle((current) => current + 1)
              requestAnimationFrame(() => input.current?.focus())
            }}
          >
            다시 확인하기
          </Button>
        )
      ) : (
        <form
          noValidate
          className="mt-5 grid w-full justify-items-center gap-3"
          onSubmit={verify}
          aria-busy={!!pending}
        >
          <label className="sr-only" htmlFor={id + "-code"}>
            6자리 인증 코드
          </label>
          <InputOTP
            id={id + "-code"}
            ref={input}
            value={code}
            disabled={expired || !!pending}
            className="max-w-full [&_[data-slot=input-otp-slot]]:size-[clamp(1.25rem,13cqw,2.5rem)]"
            onChange={edit}
            aria-invalid={issue?.kind === "code"}
            aria-describedby={
              issue?.kind === "code" ? id + "-issue" : undefined
            }
            onPaste={(e) => {
              const pasted = e.clipboardData
                .getData("text")
                .replace(/[^0-9]/g, "")
              if (pasted.length === 6) {
                e.preventDefault()
                edit(pasted)
              }
            }}
          />
          <div className="min-h-5 text-xs leading-5">
            {expired ? (
              <p role="status" className="font-medium text-destructive">
                코드가 만료됐어요.
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-muted-foreground">
                <Clock3 className="size-3.5" aria-hidden />
                <span>남은 시간</span>
                <span
                  role="timer"
                  className="font-semibold text-foreground tabular-nums"
                >
                  {minutes}:{seconds}
                </span>
              </p>
            )}
          </div>
          {issue && (
            <Alert variant="destructive" id={id + "-issue"}>
              <AlertDescription>{issue.message}</AlertDescription>
            </Alert>
          )}
          <Button
            type="submit"
            disabled={!!pending || expired}
            className="w-full"
          >
            {pending === "verify" ? "확인하는 중…" : "코드 확인하기"}{" "}
            <ArrowRight aria-hidden />
          </Button>
          {!onVerify && !expired && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={!!pending}
              onClick={() => {
                edit(exampleCode)
                input.current?.focus()
              }}
            >
              예제 코드 채우기
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!!pending || time.wait > 0}
            onClick={resend}
          >
            {pending === "resend"
              ? "다시 보내는 중…"
              : time.wait > 0
                ? `코드 다시 받기 (${time.wait}초)`
                : "코드 다시 받기"}
          </Button>
          {notice && (
            <p role="status" className="text-xs text-muted-foreground">
              {notice}
            </p>
          )}
        </form>
      )}
    </section>
  )
}
