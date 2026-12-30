"use client"

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react"
import {
  ArrowLeft,
  ArrowRight,
  CircleAlert,
  Clock3,
  Ellipsis,
  GitMerge,
  History as HistoryIcon,
  RotateCcw,
  Save,
} from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Timeline } from "@/components/ui/display"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { RichTextEditor } from "@/components/ui/rich-text-editor"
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
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const initial =
  "**다음 배포에서 확인할 것**\n\n- 모바일 미리보기 다시 보기\n- 변경된 안내 문구 정리"
function Editor({
  draft,
  edit,
  saved,
  commit,
  onSave,
}: {
  draft: string
  edit: (text: string) => void
  saved: string
  commit: (text: string) => void
  onSave?: NotebookProps["onSave"]
}) {
  const id = useId()
  const [mode, setMode] = useState("rich")
  const [allTools, setAllTools] = useState(false)
  const { run, pending } = useSingleRequest()
  const [failed, setFailed] = useState(false)
  const [firstSave, setFirstSave] = useState(true)
  const changed = draft !== saved
  const form = useRef<HTMLFormElement>(null)
  const returnToEditor = useRef(false)
  useLayoutEffect(() => {
    if (changed || !returnToEditor.current) return
    returnToEditor.current = false
    const active = document.activeElement
    if (
      active !== document.body &&
      !(active?.matches("button:disabled") && form.current?.contains(active))
    )
      return
    form.current
      ?.querySelector<HTMLElement>(
        'textarea,pre[tabindex],[role="textbox"]:not([hidden] *)'
      )
      ?.focus()
  }, [changed])
  function update(text: string) {
    edit(text)
    setFailed(false)
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !changed || !draft.trim()) return
    setFailed(false)
    const result = await run(() => {
      if (onSave) return onSave(draft)
      if (firstSave) {
        setFirstSave(false)
        throw new Error("Demo save")
      }
    })
    if (!result) return
    if (!result.ok) {
      setFailed(true)
      return
    }
    returnToEditor.current = true
    commit(draft)
    toast.success("메모를 저장했어요.")
  }
  return (
    <form
      className="grid w-full min-w-0 gap-4 text-sm"
      ref={form}
      data-block-preview="notes"
      aria-labelledby={id}
      onSubmit={save}
    >
      <header className="flex flex-wrap items-start justify-between gap-2">
        <h3 id={id} className="text-[22px] font-semibold tracking-tight">
          배포 준비 메모
        </h3>
        <span
          role="status"
          className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs/4 text-muted-foreground"
        >
          {pending
            ? "저장 중"
            : failed
              ? "저장 실패"
              : changed
                ? "저장 전"
                : "최신본"}
        </span>
      </header>
      <div className="grid min-w-0 gap-2">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <ToggleGroup
            type="single"
            value={mode}
            onValueChange={(v) => v && setMode(v)}
            aria-label="편집 방식"
            className="w-fit rounded-xl bg-muted p-0.5"
          >
            <ToggleGroupItem
              value="rich"
              size="sm"
              className="min-w-0 rounded-lg px-3 text-xs"
            >
              서식 편집
            </ToggleGroupItem>
            <ToggleGroupItem
              value="text"
              size="sm"
              className="min-w-0 rounded-lg px-3 text-xs"
            >
              텍스트
            </ToggleGroupItem>
          </ToggleGroup>
          {mode === "rich" && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              aria-expanded={allTools}
              aria-controls={id + "-editor"}
              onClick={() => setAllTools(!allTools)}
              className="px-2 @min-[22rem]:hidden"
            >
              <Ellipsis aria-hidden />
              {allTools ? "서식 접기" : "서식 더보기"}
            </Button>
          )}
        </div>
        {mode === "rich" ? (
          <div
            id={id + "-editor"}
            className={
              "min-w-0 [&>div]:max-w-none " +
              (allTools
                ? ""
                : "@max-[22rem]:[&_[role=group]>button:nth-child(n+5)]:hidden")
            }
          >
            <RichTextEditor
              value={draft}
              onValueChange={update}
              label="메모 본문"
              readOnly={pending}
            />
          </div>
        ) : (
          <Textarea
            value={draft}
            onChange={(e) => update(e.target.value)}
            aria-label="메모 본문"
            aria-describedby={id + "-help"}
            readOnly={pending}
            className="min-h-40"
          />
        )}
        <p id={id + "-help"} className="text-xs text-muted-foreground">
          {mode === "text"
            ? "줄바꿈과 목록 기호를 그대로 저장해요."
            : "텍스트로 바꿔도 줄바꿈과 목록이 남아요."}
        </p>
      </div>
      {!onSave && firstSave && (
        <p className="-mt-2 rounded-xl bg-muted/60 px-3 py-2 text-xs/5 break-keep text-muted-foreground">
          첫 저장은 실패해요. 작성한 내용은 사라지지 않아요.
        </p>
      )}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/65 pt-3">
        {failed && (
          <p role="alert" className="grid w-full gap-0.5 text-sm/5 break-keep">
            <strong className="font-semibold text-foreground">
              저장하지 못했어요.
            </strong>
            <span>작성한 메모는 그대로예요. 다시 저장해 주세요.</span>
          </p>
        )}
        {!draft.trim() && (
          <p className="text-xs/5 text-muted-foreground">
            저장하려면 메모를 입력해 주세요.
          </p>
        )}
        {changed && (
          <details className="min-w-0 grow text-xs/5 text-muted-foreground open:basis-full">
            <summary className="w-fit cursor-pointer py-1">
              마지막 저장본 보기
            </summary>
            <p className="mt-1.5 rounded-xl bg-muted/50 p-3 wrap-anywhere whitespace-pre-wrap">
              {saved}
            </p>
          </details>
        )}
        <div className="ms-auto flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!changed || pending}
            onClick={() => {
              returnToEditor.current = true
              edit(saved)
              setFailed(false)
              toast.success("저장된 메모로 되돌렸어요.")
            }}
          >
            저장본으로 되돌리기
          </Button>
          <Button
            size="sm"
            type="submit"
            loading={pending}
            disabled={!changed || !draft.trim()}
          >
            <Save aria-hidden />
            {failed ? "다시 저장" : "저장하기"}
          </Button>
        </div>
      </footer>
    </form>
  )
}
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

function Versions({
  revisions,
  onRestore,
  commit,
}: {
  revisions: readonly Revision[]
  onRestore?: NotebookProps["onRestore"]
  commit: (text: string) => void
}) {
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
      commit(view.before)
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
      className="mx-auto grid w-full max-w-[38rem] gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <HistoryIcon aria-hidden size={14} /> 메모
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
              className="min-h-16 w-full justify-start rounded-xl px-1 py-2 whitespace-normal aria-pressed:bg-muted [&>span]:w-full"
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
const initialDraft =
  "금요일 오후 2시에 배포를 시작해요. 30분 동안 오류를 확인해요."
const initialLatest =
  "금요일 오후 3시에 배포를 시작해요. 일정은 팀 채널에 공유했어요."

function Merge({
  draft,
  setDraft,
  latest,
  onResolve,
  commit,
}: {
  draft: string
  setDraft: (s: string) => void
  latest: string
  onResolve?: NotebookProps["onResolve"]
  commit: (s: string) => void
}) {
  const id = useId()
  const [compare, flip] = useState(false)
  const [open, setOpen] = useState(false)
  const [selection, setSelection] = useState<{
    key: "draft" | "latest"
    version: string
  }>()
  const choice = selection?.version === latest ? selection.key : undefined
  const currentVersion = useRef(latest)
  useLayoutEffect(() => {
    currentVersion.current = latest
  }, [latest])
  const [resolved, setResolved] = useState<"draft" | "latest">()
  const { pending, run } = useSingleRequest()
  const [error, setError] = useState(false)
  const attempt = useRef(0)
  const editor = useRef<HTMLTextAreaElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const versions = [
    {
      key: "draft",
      title: "내 초안",
      detail: "이 화면에서 편집 중",
      text: draft,
    },
    {
      key: "latest",
      title: "최신본",
      detail: "팀원이 먼저 저장",
      text: latest,
    },
  ] as const

  function changeOpen(next: boolean) {
    if (pending) return
    if (next) {
      setSelection(undefined)
      setError(false)
    }
    setOpen(next)
  }
  async function resolve() {
    if (!choice || (choice === "draft" && !draft.trim())) return
    const text = choice === "draft" ? draft : latest
    setError(false)
    const result = await run(() => {
      if (onResolve) return onResolve(choice, text)
      if (attempt.current++ === 0) throw new Error("Demo save")
    })
    if (!result || currentVersion.current !== latest) return
    if (!result.ok) {
      setError(true)
      return
    }
    toast.success(
      choice === "draft" ? "내 초안을 저장했어요." : "최신본을 가져왔어요."
    )
    setResolved(choice)
    commit(text)
    setOpen(false)
  }
  return (
    <section
      data-block-preview="save-conflict"
      aria-labelledby={id}
      className="grid w-full min-w-0 gap-4 text-sm"
    >
      <header className="flex min-w-0 flex-wrap items-center gap-3">
        <h3 id={id} className="text-xl font-semibold">
          배포 안내
        </h3>
        <Badge variant="secondary">{resolved ? "저장됨" : "미저장"}</Badge>
      </header>
      <div className="grid gap-2">
        <label htmlFor={id + "-draft"} className="text-[13px] font-medium">
          {resolved
            ? "저장한 내용 · " + (resolved === "draft" ? "내 초안" : "최신본")
            : "내 초안"}
        </label>
        <Textarea
          ref={editor}
          id={id + "-draft"}
          value={draft}
          readOnly={!!resolved}
          maxLength={1000}
          onChange={(e) => setDraft(e.target.value)}
          className="min-h-20 resize-y rounded-xl"
        />
      </div>
      {resolved ? (
        !onResolve && (
          <div className="flex justify-end">
            <Button
              size="sm"
              type="button"
              variant="tertiary"
              onClick={() => {
                setResolved(undefined)
                setDraft(initialDraft)
                attempt.current = 0
                editor.current?.focus({ preventScroll: true })
              }}
            >
              다시 체험하기
            </Button>
          </div>
        )
      ) : (
        <>
          <div className="grid gap-3 rounded-2xl bg-muted/55 p-4">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-sm font-semibold">
                {compare ? "최신본" : "내 초안"} 미리보기
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                aria-pressed={compare}
                onClick={() => flip(!compare)}
              >
                {compare ? "초안 보기" : "최신본 보기"}
              </Button>
            </div>
            <p
              aria-live="polite"
              className="min-h-14 text-base/7 wrap-anywhere whitespace-pre-wrap"
            >
              <VersionText
                text={compare ? latest : draft}
                other={compare ? draft : latest}
              />
            </p>
          </div>
          <Alert
            variant="warning"
            role="note"
            className="shadow-none ring-1 ring-amber-500/15 ring-inset dark:bg-amber-500/8"
          >
            <CircleAlert aria-hidden />
            <AlertTitle>편집하는 동안 최신본이 생겼어요</AlertTitle>
            <AlertDescription className="text-[13px]/5 break-keep">
              내 초안은 그대로예요. 두 버전을 보고 남길 내용을 정해 주세요.
            </AlertDescription>
          </Alert>
          <Dialog open={open} onOpenChange={changeOpen}>
            <div className="flex justify-end">
              <DialogTrigger asChild>
                <Button ref={trigger} size="sm" type="button">
                  <GitMerge aria-hidden />두 버전 비교
                </Button>
              </DialogTrigger>
            </div>
            <DialogContent
              className="grid-cols-[minmax(0,1fr)] p-4 sm:max-w-[39rem] sm:p-6"
              showCloseButton={!pending}
              onEscapeKeyDown={(e) => {
                if (pending) e.preventDefault()
              }}
              onInteractOutside={(e) => {
                if (pending) e.preventDefault()
              }}
              onCloseAutoFocus={(e) => {
                e.preventDefault()
                ;(trigger.current ?? editor.current)?.focus({
                  preventScroll: true,
                })
              }}
            >
              <div className="space-y-2 pe-6">
                <DialogTitle>어떤 내용을 남길까요?</DialogTitle>
                <DialogDescription>
                  서로 다른 부분을 표시했어요. 저장 전에는 내용이 바뀌지 않아요.
                </DialogDescription>
              </div>
              <RadioGroup
                aria-label="남길 버전"
                value={choice ?? ""}
                onValueChange={(value) => {
                  setSelection({
                    key: value === "draft" ? "draft" : "latest",
                    version: latest,
                  })
                  setError(false)
                }}
                disabled={pending}
                className="grid-cols-[minmax(0,1fr)] items-stretch sm:grid-cols-2"
              >
                {versions.map((version) => (
                  <label
                    key={version.key}
                    className="flex min-w-0 cursor-pointer flex-col gap-2.5 rounded-2xl border border-border/65 bg-muted/45 p-3 transition-colors has-aria-checked:border-[var(--ui-action,var(--primary))]/65 has-aria-checked:bg-primary/5 motion-reduce:transition-none"
                  >
                    <span className="flex min-w-0 items-start gap-2.5">
                      <RadioGroupItem
                        value={version.key}
                        aria-label={version.title}
                        aria-describedby={id + "-" + version.key + "-version"}
                        disabled={version.key === "draft" && !draft.trim()}
                        className="mt-1"
                      />
                      <span className="grid min-w-0">
                        <span className="font-semibold">{version.title}</span>
                        <span className="text-xs text-muted-foreground">
                          {version.detail}
                        </span>
                      </span>
                    </span>
                    <span
                      id={id + "-" + version.key + "-version"}
                      className="max-h-36 overflow-auto border-t border-border/70 pt-2.5 text-[13px]/6 wrap-anywhere whitespace-pre-wrap"
                    >
                      <VersionText
                        text={version.text}
                        other={version.key === "draft" ? latest : draft}
                      />
                    </span>
                  </label>
                ))}
              </RadioGroup>
              {error && choice && (
                <Alert
                  role="alert"
                  variant="warning"
                  className="shadow-none ring-1 ring-amber-500/15 ring-inset dark:bg-amber-500/8"
                >
                  <CircleAlert aria-hidden />
                  <AlertTitle>저장하지 못했어요</AlertTitle>
                  <AlertDescription>
                    선택한 버전과 내 초안은 유지했어요. 다시 저장해 주세요.
                  </AlertDescription>
                </Alert>
              )}
              <p
                role="status"
                className="text-[13px]/5 break-keep text-foreground"
              >
                {selection && selection.version !== latest
                  ? "비교 중에 최신본이 바뀌었어요. 다시 선택해 주세요."
                  : choice === "draft"
                    ? "내 초안을 남기고 팀의 최신본을 교체해요."
                    : choice === "latest"
                      ? "팀의 최신본을 남기고 내 초안을 교체해요."
                      : "저장할 버전을 선택해 주세요."}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <DialogClose asChild>
                  <Button
                    size="sm"
                    type="button"
                    disabled={pending}
                    variant="tertiary"
                  >
                    취소
                  </Button>
                </DialogClose>
                <Button
                  type="button"
                  size="sm"
                  loading={pending}
                  disabled={!choice}
                  onClick={() => void resolve()}
                >
                  {error && choice ? "다시 저장" : "선택한 버전 저장"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </>
      )}
    </section>
  )
}

type NotebookProps = {
  initialNote?: string
  onSave?: (value: string) => void | Promise<void>
  revisions?: readonly Revision[]
  onRestore?: (revision: Revision) => void | Promise<void>
  latest?: string
  onResolve?: (choice: "draft" | "latest", text: string) => void | Promise<void>
}
const modes = ["편집", "변경 이력", "버전 비교"] as const
function Notebook({
  initialNote,
  revisions = sample,
  latest = initialLatest,
  onResolve,
  onRestore,
  onSave,
  start,
}: { start: number } & NotebookProps) {
  const [mode, setMode] = useState(start)
  const [saved, setSaved] = useState(
    initialNote ?? (start === 2 ? initialDraft : initial)
  )
  const [draft, edit] = useState(saved)
  const [history, record] = useState<Revision[]>([])

  const [version, reload] = useState(0)
  function commit(text: string) {
    if (text !== saved) {
      const entry = {
        id: "local-" + history.length,
        who: "나",
        date: new Intl.DateTimeFormat("ko-KR", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date()),
        title: "배포 준비 메모",
        before: saved,
        after: text,
      }
      record((rows) => [entry, ...rows])
    }
    edit(text)
    setSaved(text)
    if (mode !== 0) reload((n) => n + 1)
  }
  return (
    <section
      className="@container mx-auto grid w-full max-w-[45rem] min-w-0 gap-5 rounded-[20px] bg-card p-[clamp(.75rem,4cqw,2rem)] text-sm"
      data-notebook=""
    >
      <nav
        className="flex flex-wrap items-center gap-1 border-b border-border/65 pb-3"
        aria-label="메모 작업"
      >
        {modes.map((title, i) => (
          <button
            key={title}
            type="button"
            aria-pressed={mode === i}
            className="min-h-10 rounded-xl px-[clamp(6px,2cqw,14px)] text-[13px] font-medium text-muted-foreground hover:bg-muted focus-visible:outline-2 aria-pressed:bg-muted aria-pressed:text-foreground"
            onClick={() => setMode(i)}
          >
            {title}
          </button>
        ))}
      </nav>
      <div hidden={mode !== 0}>
        <Editor
          key={version}
          saved={saved}
          draft={draft}
          edit={edit}
          onSave={onSave}
          commit={commit}
        />
      </div>
      {mode === 1 && (
        <Versions
          revisions={[...history, ...revisions]}
          onRestore={onRestore}
          commit={commit}
        />
      )}
      {mode === 2 && (
        <Merge
          draft={draft}
          setDraft={edit}
          latest={latest}
          onResolve={onResolve}
          commit={commit}
        />
      )}
    </section>
  )
}
export function NoteEditor(
  props: Pick<NotebookProps, "initialNote" | "onSave"> = {}
) {
  return <Notebook start={0} {...props} />
}
export function NoteHistory(
  props: Pick<NotebookProps, "revisions" | "onRestore"> = {}
) {
  return <Notebook start={1} {...props} />
}
export function NoteConflict(
  props: Pick<NotebookProps, "latest" | "onResolve"> = {}
) {
  return <Notebook start={2} {...props} />
}

function VersionText({ text, other }: { text: string; other: string }) {
  if (!text.trim()) return <>내용이 없어요.</>
  const a = Array.from(text),
    b = Array.from(other)
  let i = 0,
    end = 0
  while (i < a.length && a[i] === b[i]) i++
  while (
    end < Math.min(a.length, b.length) - i &&
    a[a.length - end - 1] === b[b.length - end - 1]
  )
    end++
  const mid = a.slice(i, a.length - end).join("")
  return (
    <>
      {a.slice(0, i).join("")}
      {mid.split(/(\s+)/).map((part, j) =>
        !part.trim() || other.includes(part) ? (
          part
        ) : (
          <mark key={j} className="rounded-sm bg-amber-400/25 text-inherit">
            {part}
          </mark>
        )
      )}
      {a.slice(a.length - end).join("")}
    </>
  )
}
