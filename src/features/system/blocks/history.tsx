"use client"

import { useId, useRef, useState } from "react"
import {
  ArrowLeft,
  ArrowRight,
  Clock3,
  History as HistoryIcon,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Timeline } from "@/components/ui/display"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

export type Revision = {
  id: string
  who: string
  date: string
  title: string
  before: string
  after: string
}
const sample: Revision[] = [
  {
    id: "r3",
    who: "김서아",
    date: "12.23 · 15:24",
    title: "검토 일정 변경",
    before: "금요일 오전에 검토할게요.",
    after: "월요일 오전에 검토할게요.",
  },
  {
    id: "r2",
    who: "박하린",
    date: "12.22 · 10:12",
    title: "공유 범위 수정",
    before: "작업실 멤버만 볼 수 있어요.",
    after: "링크를 받은 팀원이 볼 수 있어요.",
  },
  {
    id: "r1",
    who: "김서아",
    date: "12.21 · 17:40",
    title: "문서 제목 수정",
    before: "방문 데이터 정리",
    after: "12월 활동 보고서",
  },
]

export function RevisionLabel({
  row,
}: {
  row: Pick<Revision, "who" | "date" | "title">
}) {
  return (
    <>
      <Avatar className="size-8 shrink-0 @max-[15rem]:hidden">
        <AvatarFallback className="bg-primary/10 text-xs text-(--ui-secondary-fg,var(--foreground))">
          {row.who.slice(-2)}
        </AvatarFallback>
      </Avatar>
      <span className="min-w-0 flex-1 text-start">
        <span className="block font-semibold">{row.title}</span>
        <span className="block text-[13px]/5 font-normal text-muted-foreground">
          {row.who} · {row.date}
        </span>
      </span>
    </>
  )
}

export default function Example({
  revisions = sample,
  onRestore,
}: {
  revisions?: readonly Revision[]
  onRestore?: (revision: Revision) => void | Promise<void>
} = {}) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const { pending, run } = useSingleRequest()
  const [author, setAuthor] = useState("")
  const [view, setView] = useState<Revision>()
  const [confirm, setConfirm] = useState(false)
  const [selectedId, select] = useState<string>()
  const panelTitle = useRef<HTMLHeadingElement>(null)
  const [error, setError] = useState("")
  const [restored, setRestored] = useState<string>()
  const authors = Array.from(new Set(revisions.map((row) => row.who)))
  const activeRevision = revisions.find((row) => row.id === restored)
  const shown = revisions.filter((row) => !author || row.who === author)
  const index = shown.findIndex((r) => r.id === view?.id)
  function inspect(row: Revision) {
    select(row.id)
    setView(row)
    setConfirm(false)
    setError("")
    if (view) requestAnimationFrame(() => panelTitle.current?.focus())
  }
  function close() {
    if (pending) return
    setView(undefined)
    setConfirm(false)
    setError("")
  }
  async function restore() {
    if (!view || pending) return
    setError("")
    const result = await run(() => onRestore?.(view))
    if (!result) return
    if (result.ok) {
      setRestored(view.id)
      toast.success("‘" + view.title + "’ 변경 전으로 되돌렸어요.")
      setView(undefined)
      setConfirm(false)
    } else setError("복원하지 못했어요. 다시 시도해 주세요.")
  }
  return (
    <section
      data-block-preview="history"
      aria-labelledby={id}
      className="studio-block studio-block-padded max-w-[26rem]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <HistoryIcon aria-hidden size={14} /> 문서 · 버전
          </span>
          <h2 id={id} className="text-base font-semibold tracking-tight">
            변경 이력
          </h2>
        </div>
        <Select
          value={author || "_all"}
          onValueChange={(value) => setAuthor(value === "_all" ? "" : value)}
        >
          <SelectTrigger aria-label="수정한 사람" className="w-auto">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">모든 멤버</SelectItem>
            {authors.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ol className="mt-4 divide-y divide-border/65 border-y border-border/65">
        {shown.map((row) => (
          <li key={row.id}>
            <Button
              type="button"
              variant="ghost"
              id={id + "-" + row.id}
              aria-pressed={selectedId === row.id}
              className="-mx-1 min-h-16 w-[calc(100%+0.5rem)] justify-start rounded-xl px-2 py-2 whitespace-normal aria-pressed:bg-muted [&>span]:w-full"
              onClick={(event) => {
                trigger.current = event.currentTarget
                inspect(row)
              }}
            >
              <RevisionLabel row={row} />
              {restored === row.id ? (
                <Badge variant="secondary">복원됨</Badge>
              ) : (
                <ArrowRight
                  aria-hidden
                  className="size-4 shrink-0 text-muted-foreground"
                />
              )}
            </Button>
          </li>
        ))}
      </ol>
      {!shown.length && (
        <p className="py-2 text-sm text-muted-foreground">기록이 없어요.</p>
      )}
      {activeRevision && (
        <div className="mt-3 rounded-xl border border-border/70 bg-muted/40 px-3 py-2">
          <p className="text-xs text-muted-foreground">복원한 내용</p>
          <p className="mt-0.5 text-sm font-medium wrap-anywhere">
            {activeRevision.before}
          </p>
        </div>
      )}
      <p className="mt-3 flex items-start gap-1.5 text-xs/5 text-muted-foreground">
        <Clock3 aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        변경 내역을 눌러 이전 버전과 비교해요.
      </p>
      <Sheet
        open={!!view}
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <SheetContent
          className="w-[min(100%,28rem)] sm:max-w-md"
          showCloseButton={!pending}
          onEscapeKeyDown={(event) => {
            if (pending) event.preventDefault()
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault()
            const target =
              document.getElementById(id + "-" + selectedId) ?? trigger.current
            target?.focus()
          }}
        >
          {view && (
            <>
              <SheetHeader className="pe-14">
                <SheetTitle ref={panelTitle} tabIndex={-1}>
                  {view.title}
                </SheetTitle>
                <SheetDescription>
                  {view.who} · {view.date}
                </SheetDescription>
              </SheetHeader>
              <div className="mx-4 grid gap-5 pb-6">
                {shown.length > 1 && !confirm && (
                  <nav
                    aria-label="버전 이동"
                    className="flex items-center justify-between gap-2"
                  >
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={index < 1}
                      onClick={() => inspect(shown[index - 1])}
                    >
                      <ArrowLeft aria-hidden />
                      이전 항목
                    </Button>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {index + 1} / {shown.length}
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      disabled={index < 0 || index === shown.length - 1}
                      onClick={() => inspect(shown[index + 1])}
                    >
                      다음 항목
                      <ArrowRight aria-hidden />
                    </Button>
                  </nav>
                )}
                <div className="ms-1 rounded-2xl bg-muted/45 py-4 ps-5 pe-3 wrap-anywhere">
                  <Timeline
                    events={[
                      { id: "before", time: "변경 전", label: view.before },
                      { id: "after", time: "변경 후", label: view.after },
                    ]}
                  />
                </div>
                {confirm && (
                  <p className="rounded-xl border border-border/75 px-3 py-2.5 text-sm">
                    이전 버전으로 바꿀까요? 원래 문구가 다시 적용돼요.
                  </p>
                )}
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  {confirm && (
                    <Button
                      type="button"
                      variant="tertiary"
                      disabled={pending}
                      onClick={() => {
                        setConfirm(false)
                        setError("")
                      }}
                    >
                      <ArrowLeft aria-hidden />
                      비교로 돌아가기
                    </Button>
                  )}
                  <Button
                    type="button"
                    loading={pending}
                    onClick={() =>
                      confirm ? void restore() : setConfirm(true)
                    }
                  >
                    <RotateCcw aria-hidden />
                    {confirm ? "복원 확정" : "이전 버전 복원"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </section>
  )
}
