"use client"

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react"
import { ArrowRight, Clock3 } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { focusInStep, useStepFocus } from "@/hooks/use-step-focus"
import { useToastOptions } from "@/hooks/use-toast-options"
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
  const resendButton = useRef<HTMLButtonElement>(null)
  const { run, cancel, pending: busy } = useSingleRequest()
  const toastOptions = useToastOptions()
  const nextFocus = useRef<"code" | "retry" | "select" | "expired" | null>(null)
  const deadline = useRef(0)
  const [code, setCode] = useState("")
  const [time, setTime] = useState({
    remaining: durationSeconds,
    wait: resendSeconds,
  })
  const [operation, setOperation] = useState<"verify" | "resend">("verify")
  const pending = busy ? operation : undefined
  const [complete, setComplete] = useState(false)
  const [issue, setIssue] = useState<{
    message: string
    kind: "code" | "resend"
  }>()
  const [cycle, setCycle] = useState(0)
  const expired = time.remaining <= 0
  const hasExpired = () => deadline.current <= Date.now()
  const minutes = Math.floor(time.remaining / 60)
  const seconds = String(time.remaining % 60).padStart(2, "0")

  useStepFocus(complete, complete ? heading : input)

  // A new cycle may render once with the previous disabled input.
  useLayoutEffect(() => {
    const intent = nextFocus.current
    if (!intent || busy) return
    const retry = resendButton.current
    const next =
      intent === "expired" && retry?.disabled
        ? heading.current
        : intent === "retry" || intent === "expired"
          ? retry
          : input.current
    if (!next || next.matches(":disabled")) return
    nextFocus.current = null
    focusInStep(next)
    if (intent === "select" && next.matches(":focus")) input.current?.select()
  }, [busy, cycle, expired, issue])

  const expire = useEffectEvent(() => {
    setCode("")
    if (pending === "resend") return
    const active = document.activeElement
    const needsFocus =
      input.current?.form?.contains(active) ||
      (pending === "verify" && active === document.body)
    if (pending === "verify") cancel()
    if (needsFocus) nextFocus.current = "expired"
  })
  useEffect(() => {
    if (complete) return
    let didExpire = false
    const started = Date.now()
    deadline.current = started + durationSeconds * 1000
    const timer = window.setInterval(tick, 1000)
    function tick() {
      const elapsed = Math.floor((Date.now() - started) / 1000)
      if (elapsed >= durationSeconds && !didExpire) {
        didExpire = true
        expire()
      }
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
    if (!busy && !hasExpired()) {
      setCode(value)
      setIssue(undefined)
    }
  }

  async function verify(event: FormEvent) {
    event.preventDefault()
    if (busy || expired || hasExpired()) return
    if (code.length < 6) {
      setIssue({ kind: "code", message: "숫자 6자리를 입력해 주세요." })
      input.current?.focus()
      return
    }
    setOperation("verify")
    setIssue(undefined)
    const result = await run(
      () => {
        if (onVerify) return onVerify(code)
        if (code !== exampleCode) throw new Error("Incorrect example code")
      },
      { restoreFocusOnError: false }
    )
    if (!result || hasExpired()) return
    if (result.ok) {
      setCode("")
      setComplete(true)
    } else {
      setIssue({
        kind: "code",
        message: "코드를 확인하지 못했어요. 다시 입력해 주세요.",
      })
      nextFocus.current = "select"
    }
  }

  async function resend() {
    if (busy || time.wait > 0) return
    setOperation("resend")
    setIssue(undefined)
    const result = await run(() => onResend?.())
    if (!result) return
    if (result.ok) {
      setCode("")
      nextFocus.current = "code"
      setCycle((current) => current + 1)
      toast.success(
        onResend ? "새 코드를 보냈어요." : "예제 코드를 다시 준비했어요.",
        toastOptions()
      )
    } else {
      nextFocus.current = "retry"
      setIssue({
        kind: "resend",
        message: "코드를 다시 보내지 못했어요. 잠시 후 시도해 주세요.",
      })
    }
  }
  return (
    <section
      data-block-preview="verify-code"
      aria-labelledby={id + "-title"}
      className="mx-auto grid w-full max-w-[26rem] min-w-0 justify-items-center py-6 text-center [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_form]:gap-5 [&_input:not([type=checkbox])]:min-h-11"
    >
      <h3
        id={id + "-title"}
        tabIndex={complete || expired ? -1 : undefined}
        ref={heading}
        className="text-xl/7 font-semibold tracking-tight break-keep"
      >
        {complete
          ? "코드를 확인했어요"
          : expired
            ? "새 인증 코드가 필요해요"
            : "인증 코드를 입력해 주세요"}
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
            {expired
              ? "새 코드를 받아 다시 입력해 주세요."
              : onVerify
                ? "이 주소로 보낸 숫자 6자리를 입력해 주세요."
                : "예제 코드 6자리를 입력해 주세요."}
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
            aria-invalid={!expired && issue?.kind === "code"}
            aria-describedby={
              !expired && issue?.kind === "code"
                ? id + "-issue"
                : id + "-remaining"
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
          <div className="min-h-12 text-sm leading-5">
            {expired ? (
              <p
                id={id + "-remaining"}
                role="status"
                className="text-sm font-medium text-[var(--ui-error-text,var(--destructive))]"
              >
                코드가 만료됐어요.
              </p>
            ) : (
              <p
                id={id + "-remaining"}
                className="inline-flex items-center gap-1.5 text-muted-foreground"
              >
                <Clock3 className="size-3.5" aria-hidden />
                <span>코드 만료까지</span>
                <span
                  role="timer"
                  className="font-semibold text-foreground tabular-nums"
                >
                  <span className="text-3xl tracking-tight tabular-nums">
                    {minutes}:{seconds}
                  </span>
                </span>
              </p>
            )}
          </div>
          {issue && (!expired || issue.kind === "resend") && (
            <Alert variant="destructive" id={id + "-issue"}>
              <AlertDescription>{issue.message}</AlertDescription>
            </Alert>
          )}
          <Button
            type="submit"
            variant={expired ? "ghost" : "default"}
            size={expired ? "sm" : "default"}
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
            ref={resendButton}
            variant={expired ? "default" : "ghost"}
            size={expired ? "default" : "sm"}
            className={expired ? "w-full" : undefined}
            disabled={!!pending || time.wait > 0}
            onClick={resend}
          >
            {pending === "resend"
              ? "다시 보내는 중…"
              : time.wait > 0
                ? `코드 다시 받기 (${time.wait}초)`
                : "코드 다시 받기"}
          </Button>
        </form>
      )}
    </section>
  )
}
