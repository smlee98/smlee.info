"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import { ArrowRight, Check, ClipboardList, Pencil } from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { useStepFocus } from "@/hooks/use-step-focus"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Stepper } from "@/components/ui/stepper"
import { Textarea } from "@/components/ui/textarea"

export type Application = { name: string; email: string; goal: string }
const empty: Application = { name: "", email: "", goal: "" }
const stages = ["기본 정보", "참여 목적", "최종 확인"]

export default function Example({
  onApply,
}: { onApply?: (data: Application) => void | Promise<void> } = {}) {
  const id = useId()
  const [step, setStep] = useState(0)
  const [details, setDetails] = useState(empty)
  const [error, setError] = useState<{
    field: keyof Application | "form"
    message: string
  }>()
  const { pending: busy, run } = useSingleRequest()
  const returnRow = useRef<number | null>(null)
  const [reviewing, setReviewing] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const form = useRef<HTMLFormElement>(null)
  useStepFocus(step, heading)
  useLayoutEffect(() => {
    if (step === 2 && returnRow.current !== null) {
      form.current
        ?.querySelector<HTMLButtonElement>(
          '[data-review-row="' + returnRow.current + '"]'
        )
        ?.focus()
      returnRow.current = null
    }
  }, [step])

  function go(index: number) {
    setStep(index)
    if (index >= 2) setReviewing(false)
    setError(undefined)
  }
  function edit(field: keyof Application, value: string) {
    setDetails((previous) => ({ ...previous, [field]: value }))
    setError(undefined)
  }
  async function next(e: FormEvent) {
    e.preventDefault()
    if (busy || step === 3) return
    const email =
      form.current?.querySelector<HTMLInputElement>('[name="email"]')
    const field =
      step === 0
        ? !details.name.trim()
          ? "name"
          : !email?.validity.valid
            ? "email"
            : undefined
        : step === 1 && details.goal.trim().length < 5
          ? "goal"
          : undefined
    if (field) {
      setError({
        field,
        message:
          field === "name"
            ? "이름을 입력해 주세요."
            : field === "email"
              ? "이메일 주소를 확인해 주세요."
              : "참여 목적을 5자 이상 입력해 주세요.",
      })
      form.current
        ?.querySelector<HTMLElement>('[name="' + field + '"]')
        ?.focus()
      return
    }
    if (step < 2) return go(reviewing ? 2 : step + 1)
    setError(undefined)
    const result = await run(() =>
      onApply?.({
        name: details.name.trim(),
        email: details.email.trim(),
        goal: details.goal.trim(),
      })
    )
    if (!result) return
    if (result.ok) go(3)
    else
      setError({
        field: "form",
        message: "신청을 마치지 못했어요. 다시 시도해 주세요.",
      })
  }
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="application"
      className="mx-auto w-full max-w-[34rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span className="inline-flex items-center gap-2">
          <span className="studio-block-icon grid">
            {step === 3 ? (
              <Check aria-hidden size={18} />
            ) : (
              <ClipboardList aria-hidden size={18} />
            )}
          </span>
          Studio 워크숍
        </span>
        {step < 3 && (
          <span className={reviewing ? undefined : "@min-[19rem]:hidden"}>
            {reviewing
              ? "신청서 수정 중"
              : step === 2
                ? "마지막 단계"
                : "다음 · " + stages[step + 1]}
          </span>
        )}
      </header>
      {step < 3 && (
        <>
          <div className="mb-5 border-b border-border py-2 @max-[19rem]:hidden">
            <Stepper
              aria-label="신청 단계"
              value={String(step)}
              onValueChange={(value) => go(Number(value))}
              steps={stages.map((label, i) => ({
                id: String(i),
                label,
                disabled: i > step || busy || reviewing,
                status: i < step ? "complete" : undefined,
              }))}
            />
          </div>
          <Progress
            value={((step + 1) / 3) * 100}
            aria-label="신청 진행률"
            className="mb-4 @min-[19rem]:hidden"
          />
        </>
      )}
      <h2
        id={id + "-title"}
        tabIndex={-1}
        ref={heading}
        className="text-xl/7 font-semibold tracking-tight break-keep outline-none"
      >
        {
          [
            "워크숍 신청하기",
            "어떤 점이 궁금한가요?",
            "입력한 내용 확인",
            onApply ? "워크숍 신청을 마쳤어요" : "신청서 확인을 마쳤어요",
          ][step]
        }
      </h2>
      {(step < 3 || !onApply) && (
        <p className="mt-1 text-sm break-keep text-muted-foreground">
          {
            [
              "안내를 받을 이름과 이메일을 입력해 주세요.",
              "해 보고 싶은 일이나 질문을 알려 주세요.",
              "보내기 전에 잘못 입력한 정보가 없는지 살펴보세요.",
              "예시 신청서예요. 입력한 정보를 보내지 않았어요.",
            ][step]
          }
        </p>
      )}
      {step === 3 ? (
        <Button
          type="button"
          variant="outline"
          className="mt-5"
          onClick={() => {
            setDetails(empty)
            go(0)
          }}
        >
          <Pencil aria-hidden />
          다른 신청서 작성
        </Button>
      ) : (
        <form
          ref={form}
          onSubmit={next}
          aria-describedby={error ? id + "-error" : undefined}
          noValidate
          className="mt-6 grid gap-4"
        >
          {step === 0 && (
            <>
              <label className="grid gap-1.5 text-sm">
                이름
                <Input
                  name="name"
                  autoComplete="name"
                  maxLength={60}
                  aria-invalid={error?.field === "name"}
                  aria-describedby={
                    error?.field === "name" ? id + "-error" : undefined
                  }
                  value={details.name}
                  onChange={(e) => edit("name", e.target.value)}
                />
              </label>
              <label className="grid gap-1.5 text-sm">
                이메일
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  aria-invalid={error?.field === "email"}
                  aria-describedby={
                    error?.field === "email" ? id + "-error" : undefined
                  }
                  value={details.email}
                  onChange={(e) => edit("email", e.target.value)}
                />
              </label>
            </>
          )}
          {step === 1 && (
            <label className="grid gap-1.5 text-sm">
              <span className="flex items-center justify-between gap-2">
                참여 목적{" "}
                <small className="text-xs text-muted-foreground tabular-nums">
                  {details.goal.length}/240
                </small>
              </span>
              <Textarea
                name="goal"
                placeholder="예: 팀에 맞는 디자인 시스템을 만들어 보고 싶어요."
                className="max-h-44 min-h-24 resize-y"
                aria-invalid={error?.field === "goal"}
                aria-describedby={
                  error?.field === "goal" ? id + "-error" : undefined
                }
                maxLength={240}
                value={details.goal}
                onChange={(e) => edit("goal", e.target.value)}
              />
            </label>
          )}
          {step === 2 && (
            <dl className="divide-y divide-border/65 text-base">
              {(
                [
                  [0, "기본 정보", details.name + " · " + details.email],
                  [1, "참여 목적", details.goal],
                ] as const
              ).map(([index, label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 py-4"
                >
                  <dt className="col-span-full flex items-center justify-between gap-2 font-semibold">
                    {label}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      data-review-row={index}
                      aria-label={label + " 수정"}
                      onClick={() => {
                        returnRow.current = index
                        setReviewing(true)
                        go(index)
                      }}
                    >
                      <Pencil aria-hidden />
                    </Button>
                  </dt>
                  <dd className="col-span-full text-[15px]/6 wrap-anywhere whitespace-pre-wrap text-foreground">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          {error && (
            <p
              role="alert"
              id={id + "-error"}
              className="text-sm text-destructive"
            >
              {error.message}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2 border-t border-border/65 pt-3">
            {step > 0 && !reviewing && (
              <Button
                type="button"
                variant="ghost"
                disabled={busy}
                onClick={() => go(step - 1)}
              >
                이전
              </Button>
            )}
            <Button
              type="submit"
              loading={busy}
              className={step === 0 ? "w-full" : undefined}
            >
              {step === 2 ? "신청하기" : reviewing ? "다시 확인하기" : "다음"}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </form>
      )}
    </section>
  )
}
