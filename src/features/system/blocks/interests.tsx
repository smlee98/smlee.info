"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import {
  ArrowRight,
  Check,
  Code2,
  Layout,
  Lightbulb,
  Pencil,
  Shapes,
  Users,
} from "lucide-react"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"

const topics = [
  { id: "design", label: "디자인", icon: Shapes },
  { id: "develop", label: "개발", icon: Code2 },
  { id: "planning", label: "기획", icon: Layout },
  { id: "research", label: "리서치", icon: Lightbulb },
  { id: "writing", label: "글쓰기", icon: Pencil },
  { id: "collaboration", label: "협업·소통", icon: Users },
] as const
type Topic = (typeof topics)[number]["id"]

export default function Example({
  onSave,
}: { onSave?: (topics: readonly Topic[]) => void | Promise<void> } = {}) {
  const id = useId()
  const [selected, setSelected] = useState<Topic[]>([])
  const [summary, setSummary] = useState<Topic[] | null>(null)
  const { run, pending } = useSingleRequest()
  const [error, setError] = useState("")
  const heading = useRef<HTMLHeadingElement>(null)
  const previous = useRef(summary)

  useLayoutEffect(() => {
    if (previous.current !== summary)
      heading.current?.focus({ preventScroll: true })
    previous.current = summary
  }, [summary])

  async function save(options: Topic[]) {
    setError("")
    const result = await run(() => onSave?.(options))
    if (!result) return
    if (result.ok) setSummary(options)
    else setError("관심 주제를 저장하지 못했어요. 다시 시도해 주세요.")
  }

  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="interests"
      className="mx-auto w-full max-w-[34rem] min-w-0 py-4 [&_button]:min-h-11 [&_button]:motion-safe:transition-transform [&_button]:motion-safe:active:scale-[.98] [&_input:not([type=checkbox])]:min-h-11"
    >
      <h2
        id={id + "-title"}
        tabIndex={-1}
        ref={heading}
        className="text-[23px]/8 font-semibold tracking-tight outline-none"
      >
        {summary === null ? "어떤 일에 관심 있나요?" : "선택을 마쳤어요"}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {summary === null
          ? "관심 있는 주제를 골라 주세요. 여러 개를 골라도 좋아요."
          : summary.length
            ? "아래 주제를 골랐어요. 다시 선택해도 괜찮아요."
            : "지금 고른 주제는 없어요. 나중에 골라도 괜찮아요."}
      </p>
      {summary === null ? (
        <>
          <fieldset
            className="mt-5 grid gap-2 @min-[18rem]:grid-cols-2"
            disabled={pending}
          >
            <legend className="sr-only">관심 주제 선택</legend>
            {topics.map(({ id: key, label, icon: Icon }) => {
              const checked = selected.includes(key)
              return (
                <label
                  key={key}
                  data-checked={checked}
                  className="flex min-h-14 min-w-0 cursor-pointer items-center gap-2 rounded-xl border border-border/65 px-3 py-2 text-[15px] leading-5 hover:bg-muted/50 data-[checked=true]:border-(--ui-action,var(--primary))/45 data-[checked=true]:bg-(--ui-action,var(--primary))/8 motion-safe:transition-colors @min-[19rem]:gap-2.5 @min-[19rem]:px-3"
                >
                  <Checkbox
                    className="order-last ms-auto size-5 shrink-0"
                    checked={checked}
                    aria-describedby={id + "-count"}
                    disabled={pending}
                    onCheckedChange={(next) => {
                      setError("")
                      setSelected((current) =>
                        next === true
                          ? [...current, key]
                          : current.filter((value) => value !== key)
                      )
                    }}
                  />
                  <Icon
                    aria-hidden
                    className="size-5 shrink-0 text-muted-foreground"
                  />
                  <span className="min-w-0 wrap-anywhere break-keep">
                    {label}
                  </span>
                </label>
              )
            })}
          </fieldset>
          {error && (
            <p role="alert" className="mt-3 text-xs/5 text-destructive">
              {error}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-3">
            <p
              className="me-auto text-xs font-medium text-muted-foreground @max-[15rem]:basis-full"
              role="status"
              id={id + "-count"}
            >
              {selected.length}개 선택
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="@max-[15rem]:ms-auto"
              disabled={pending}
              onClick={() => save([])}
            >
              {selected.length ? "선택 없이 시작" : "건너뛰기"}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={!selected.length}
              loading={pending}
              onClick={() => save(selected)}
            >
              {selected.length
                ? selected.length + "개 주제로 시작"
                : "주제를 골라 주세요"}{" "}
              <ArrowRight aria-hidden />
            </Button>
          </div>
        </>
      ) : (
        <>
          {summary.length > 0 && (
            <ul aria-label="선택한 주제" className="mt-5 flex flex-wrap gap-2">
              {topics
                .filter((topic) => summary.includes(topic.id))
                .map((topic) => (
                  <li key={topic.id}>
                    <Badge variant="secondary">
                      <Check aria-hidden className="size-3.5" />
                      {topic.label}
                    </Badge>
                  </li>
                ))}
            </ul>
          )}
          <Button
            type="button"
            variant="outline"
            className="mt-5"
            onClick={() => {
              setSelected(summary)
              setSummary(null)
            }}
          >
            다시 선택
          </Button>
        </>
      )}
    </section>
  )
}
