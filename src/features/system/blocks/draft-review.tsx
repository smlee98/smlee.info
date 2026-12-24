"use client"

import { useId, useRef, useState } from "react"
import { Check, Minus, PenLine, Plus, Undo2 } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

const suggestion = {
  before: "주소를 다시 한번 확인해 주시기 바랍니다.",
  after: "받을 주소가 맞는지 확인해 주세요.",
}

export default function Example({
  initialText = "내일 오전부터 순서대로 배송을 시작해요. 주소를 다시 한번 확인해 주시기 바랍니다.",
  change = suggestion,
  onChange,
}: {
  initialText?: string
  change?: typeof suggestion
  onChange?: (text: string) => void
} = {}) {
  const id = useId()
  const field = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState(initialText)
  const [decision, setDecision] = useState<{
    applied: boolean
    original: string
  } | null>(null)
  const available = Boolean(change.before && text.includes(change.before))
  function update(next: string) {
    setText(next)
    setDecision(null)
    onChange?.(next)
  }
  function decide(applied: boolean) {
    if (applied) update(text.replace(change.before, () => change.after))
    setDecision({ applied, original: text })
    field.current?.focus({ preventScroll: true })
  }
  function undo() {
    if (!decision) return
    if (decision.applied) update(decision.original)
    else setDecision(null)
    field.current?.focus({ preventScroll: true })
  }
  return (
    <section
      data-block-preview="draft-review"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[50rem] text-sm"
    >
      <header className="mb-4 flex items-center gap-2.5">
        <span className="studio-block-icon grid">
          <PenLine className="size-4" aria-hidden />
        </span>
        <h3 id={id} className="text-base/5 font-semibold tracking-tight">
          <label htmlFor={id + "-draft"}>배송 안내 초안</label>
        </h3>
      </header>
      <Textarea
        id={id + "-draft"}
        ref={field}
        value={text}
        onChange={(e) => update(e.target.value)}
        className="min-h-20 resize-y rounded-xl leading-6 break-keep"
      />
      <div role="status" className="text-[13px] text-muted-foreground">
        {decision ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <span>
              {decision.applied ? "제안을 반영했어요." : "원문을 유지했어요."}
            </span>
            <Button size="sm" type="button" variant="tertiary" onClick={undo}>
              <Undo2 aria-hidden />
              되돌리기
            </Button>
          </div>
        ) : (
          !available && <p className="mt-3">제안과 일치하는 원문이 없어요.</p>
        )}
      </div>
      {available && !decision && (
        <div className="mt-5">
          <h4 className="mb-2.5 font-semibold tracking-tight break-keep">
            더 쉽게 읽히는 표현으로 바꿔볼까요?
          </h4>
          <div className="overflow-hidden rounded-xl border border-border/70 text-[13px]/5 wrap-anywhere break-keep">
            <div className="flex items-start gap-2 bg-muted/45 px-3 py-2.5 text-muted-foreground">
              <Minus className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="sr-only">원문</span>
              <del className="decoration-muted-foreground/45">
                {change.before}
              </del>
            </div>
            <div className="flex items-start gap-2 bg-emerald-500/8 px-3 py-2.5 text-emerald-800 dark:text-emerald-300">
              <Plus className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="sr-only">제안</span>
              <ins className="no-underline">{change.after}</ins>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => decide(false)}
            >
              거절
            </Button>
            <Button type="button" size="sm" onClick={() => decide(true)}>
              <Check aria-hidden />
              제안 적용
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
