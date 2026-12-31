"use client"

import { useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { DropZone } from "@/features/smlee/components/drop-zone"
import { Input } from "@/features/smlee/components/input"
import { Stepper } from "@/features/smlee/components/stepper"

import type { ApplicationFlowProps } from "./props"

import "./style.css"

export function ApplicationFlow({
  steps,
  onValidate,
  onSubmit,
}: ApplicationFlowProps) {
  const [current, setCurrent] = useState(0)
  const [draft, setDraft] = useState<Record<string, string>>({})
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [pending, setPending] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [fail, setFail] = useState("")
  const [reviewing, setReviewing] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const step = steps[current]
  const review = current === steps.length
  function go(index: number) {
    setCurrent(index)
    setFail("")
    requestAnimationFrame(() =>
      panel.current
        ?.querySelector<HTMLElement>("input,textarea,button")
        ?.focus()
    )
  }
  async function next() {
    if (pending) return
    setPending(true)
    setFail("")
    try {
      const checks = review ? steps : [step]
      for (const item of checks) {
        const problems = await onValidate(item.id, draft, files)
        if (Object.keys(problems).length) {
          setErrors(problems)
          go(steps.indexOf(item))
          return
        }
      }
      setErrors({})
      if (review) {
        await onSubmit(draft, files)
        setSubmitted(true)
      } else {
        go(reviewing ? steps.length : current + 1)
        setReviewing(false)
      }
    } catch {
      setFail("요청을 처리하지 못했어요. 내용을 확인하고 다시 시도해 주세요.")
    } finally {
      setPending(false)
    }
  }
  if (!steps.length) return <p>작성할 신청서가 없어요.</p>
  return (
    <section className="smlee-block-application">
      <h2>신청서 작성</h2>
      {submitted ? (
        <p role="status">
          {steps.length}단계의 신청 내용과 첨부 파일 {files.length}개를
          제출했어요.
        </p>
      ) : (
        <>
          <Stepper
            readOnly
            steps={[
              ...steps.map((step, i) => ({
                id: String(i),
                label: step.title,
                valid: i < current,
              })),
              { id: "review", label: "검토", valid: false },
            ]}
            current={review ? "review" : String(current)}
          />
          <div className="smlee-stack" ref={panel}>
            {review ? (
              <>
                {steps.map((s, i) => (
                  <section className="smlee-block-application-check" key={s.id}>
                    <h3>{s.title}</h3>
                    <ActionButton
                      variant="secondary"
                      disabled={pending}
                      onClick={() => {
                        setReviewing(true)
                        go(i)
                      }}
                    >
                      수정
                    </ActionButton>
                    {s.fields.map((k) => (
                      <p key={k}>
                        {k} · {draft[k] || "입력 안 함"}
                      </p>
                    ))}
                  </section>
                ))}
                <p>첨부 파일 {files.length}개</p>
              </>
            ) : (
              <>
                <h3>{step.title}</h3>
                {step.fields.map((key) => (
                  <Input
                    key={key}
                    label={key}
                    value={draft[key] ?? ""}
                    onChange={(v) => {
                      setDraft((prev) => ({ ...prev, [key]: v }))
                      setErrors((prev) => ({ ...prev, [key]: "" }))
                    }}
                    error={errors[key]}
                    readOnly={pending}
                  />
                ))}
                {current === steps.length - 1 && (
                  <DropZone
                    files={files}
                    accept={["image/jpeg", "image/png"]}
                    maxBytes={8 * 1024 * 1024}
                    multiple
                    onAdd={(v) => setFiles((prev) => [...prev, ...v])}
                    onRemove={(f) =>
                      setFiles((prev) => prev.filter((x) => x !== f))
                    }
                  />
                )}
              </>
            )}
          </div>
          {fail && (
            <p className="smlee-error" role="alert">
              {fail}
            </p>
          )}
          <div className="smlee-row">
            {current > 0 && (
              <ActionButton
                variant="secondary"
                disabled={pending}
                onClick={() => go(current - 1)}
              >
                이전
              </ActionButton>
            )}
            <ActionButton disabled={pending} onClick={() => void next()}>
              {pending
                ? "확인 중"
                : review
                  ? "신청하기"
                  : reviewing
                    ? "검토로 돌아가기"
                    : "다음"}
            </ActionButton>
          </div>
        </>
      )}
    </section>
  )
}
