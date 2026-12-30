"use client"

import { useId, useRef, useState } from "react"
import { BookOpen, FileText, Info, Quote } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatSource } from "@/components/ui/chat-content"
import { Markdown } from "@/components/ui/chat-format"

const sources = [
  {
    title: "12월 배포 계획",
    location: "2장 · 적용 범위",
    before: "이번 배포는 배송지 편집 흐름을 정리하는 작업이에요.",
    passage: "새 배송지 화면은 Studio 팀의 내부 테스트 계정에 먼저 적용해요.",
    after: "테스트를 마친 뒤 전체 공개 여부를 결정해요.",
  },
  {
    title: "QA 인수인계",
    location: "1장 · 확인 순서",
    before: "배송지 목록에서 편집 화면을 열어요.",
    passage: "새 주소를 저장한 뒤 화면을 다시 열어 주소가 유지되는지 확인해요.",
    after: "이상이 있다면 재현 순서와 함께 QA 기록에 남겨요.",
  },
  {
    title: "전체 공개 일정",
    location: "원문 없음",
    before: "",
    passage: "",
    after: "",
  },
] as const

export function SourcePassage({
  note,
}: {
  note: { before: string; passage: string; after: string }
}) {
  return (
    <>
      <div className="mt-3 space-y-2 rounded-xl border border-border/75 bg-card p-3 text-[13px]/5 break-keep">
        <p className="text-muted-foreground">{note.before}</p>
        <p className="rounded-lg border-s-2 border-(--ui-action,var(--primary))/45 bg-(--ui-action,var(--primary))/8 px-2.5 py-2.5 font-medium text-foreground">
          <mark className="bg-transparent text-inherit">{note.passage}</mark>
        </p>
        <p className="text-muted-foreground">{note.after}</p>
      </div>
    </>
  )
}

export default function Example() {
  const id = useId()
  const [selected, select] = useState(0)
  const reader = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(false)
  const citation = useRef<HTMLButtonElement | null>(null)
  const note = sources[selected]
  function pick(index: number, target: HTMLButtonElement) {
    citation.current = target
    select(index)
    setOpen(true)
    requestAnimationFrame(() => {
      reader.current?.focus({ preventScroll: true })
      reader.current?.scrollIntoView({ block: "nearest" })
    })
  }
  function close() {
    setOpen(false)
    const anchor =
      citation.current ?? document.getElementById(id + "-ref-" + selected)
    requestAnimationFrame(() => {
      anchor?.focus({ preventScroll: true })
      anchor?.scrollIntoView({ block: "nearest" })
    })
  }
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="cited-answer"
      className="mx-auto w-full max-w-[46rem] min-w-0 [&_button]:min-h-11"
    >
      <header className="flex items-center gap-2.5 border-b border-border/65 px-4 py-4 @min-[33rem]:px-5">
        <span className="studio-block-icon grid">
          <BookOpen className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3
            id={id + "-title"}
            className="text-xl/7 font-semibold tracking-tight"
          >
            출처가 있는 답변
          </h3>
          <p className="mt-0.5 text-xs/4 text-muted-foreground">
            문서 어시스턴트 · Studio
          </p>
        </div>
        <Badge variant="secondary">시연</Badge>
      </header>
      <div
        className="grid min-w-0 @min-[38rem]:data-[open=true]:grid-cols-[1.15fr_1fr]"
        data-open={open}
      >
        <div className="min-w-0 px-4 py-5 @min-[33rem]:px-5">
          <p className="mb-3 w-fit rounded-xl bg-muted px-3 py-2 text-[13px]/5 break-keep">
            이번 배포 전에 뭘 확인해야 하나요?
          </p>
          <div className="space-y-3 text-[16px]/7 break-keep">
            <Markdown>
              {"먼저 **내부 테스트 계정**에서 배송지 편집을 확인해요."}
            </Markdown>
            {[
              "새 배송지 화면은 내부 테스트 계정에 먼저 적용해요.",
              "새 주소를 저장한 뒤 다시 열어 같은 주소가 보이는지 확인해요.",
              "전체 공개 날짜는 확인되지 않았어요.",
            ].map((line, index) => (
              <p key={line}>
                {line.slice(0, line.lastIndexOf(" ") + 1)}
                <Button
                  type="button"
                  size="xs"
                  variant="ghost"
                  aria-label={`출처 ${index + 1}: ${sources[index].title}`}
                  id={id + "-ref-" + index}
                  aria-pressed={open && selected === index}
                  aria-expanded={open && selected === index}
                  aria-controls={id + "-source"}
                  className="inline-flex min-w-11 scroll-my-36 rounded-md px-1.5 align-baseline text-[15px] text-primary underline underline-offset-4 aria-pressed:bg-(--ui-action,var(--primary))/10 aria-pressed:text-(--ui-secondary-fg,var(--foreground)) aria-pressed:ring-1 aria-pressed:ring-(--ui-action,var(--primary))/45"
                  onClick={(event) => pick(index, event.currentTarget)}
                >
                  {line.slice(line.lastIndexOf(" ") + 1)}
                </Button>
              </p>
            ))}
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-xs/5 text-muted-foreground">
            <Quote className="size-3.5" aria-hidden /> 밑줄 친 말을 누르면
            근거를 볼 수 있어요.
          </p>
        </div>
        <section
          ref={reader}
          hidden={!open}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (
              event.key === "Escape" &&
              !event.defaultPrevented &&
              event.currentTarget.contains(event.target as Node)
            ) {
              event.stopPropagation()
              close()
            }
          }}
          id={id + "-source"}
          aria-label="선택한 출처"
          aria-describedby={id + "-passage"}
          className="min-w-0 scroll-mt-36 scroll-mb-24 rounded-b-[22px] border-t border-border/65 bg-muted/30 px-4 py-5 outline-offset-[-3px] focus-visible:outline-2 focus-visible:outline-ring @min-[33rem]:px-5 @min-[38rem]:rounded-bl-none @min-[38rem]:border-s @min-[38rem]:border-t-0"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <FileText className="size-3.5" aria-hidden />
              원문 보기
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {selected + 1} / {sources.length}
            </span>
          </div>
          <div className="mt-3" id={id + "-passage"}>
            <p className="text-sm font-semibold">{note.title}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {note.location}
            </p>
            {note.passage ? (
              <SourcePassage note={note} />
            ) : (
              <div className="mt-3 flex gap-2 rounded-xl border border-dashed border-border bg-card p-3 text-[13px]/5 break-keep text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
                <p>
                  공개 일정을 뒷받침하는 원문을 찾지 못했어요. 이 답변만으로
                  날짜를 결정하지 마세요.
                </p>
              </div>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="ghost"
              onClick={() => select((selected + 1) % sources.length)}
            >
              다음 근거
            </Button>
            <ChatSource name="출처 정보" href="">
              {note.passage
                ? `${note.title} · ${note.location}. Studio 작업실의 예시 문서예요.`
                : "확인된 원문이 없어요."}
            </ChatSource>
            <Button type="button" size="sm" variant="ghost" onClick={close}>
              답변으로 돌아가기
            </Button>
          </div>
        </section>
      </div>
    </section>
  )
}
