"use client"

import { useId, useLayoutEffect, useRef, useState } from "react"
import { CircleAlert, FilePenLine, GitMerge } from "lucide-react"
import { toast } from "sonner"

import { useSingleRequest } from "@/hooks/use-single-request"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"

// Match words in reading order, preserving the exact whitespace of each version.
function VersionText({ text, other }: { text: string; other: string }) {
  if (!text.trim()) return "내용이 없어요."
  const words = other.split(/\s+/)
  let start = 0
  return text.split(/(\s+)/).map((word, index) => {
    if (!word.trim()) return word
    const at = words.indexOf(word, start)
    if (at < 0)
      return (
        <mark key={index} className="rounded-sm bg-amber-400/20 text-inherit">
          {word}
        </mark>
      )
    start = at + 1
    return word
  })
}

const initialDraft =
  "금요일 오후 2시에 배포를 시작해요. 30분 동안 오류를 확인해요."
const initialLatest =
  "금요일 오후 3시에 배포를 시작해요. 일정은 팀 채널에 공유했어요."

export default function Example({
  latest = initialLatest,
  onResolve,
}: {
  latest?: string
  onResolve?: (choice: "draft" | "latest", text: string) => void | Promise<void>
} = {}) {
  const id = useId()
  const [draft, setDraft] = useState(initialDraft)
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
    setDraft(text)
    setOpen(false)
  }
  return (
    <section
      data-block-preview="save-conflict"
      aria-labelledby={id}
      className="studio-block studio-block-padded grid max-w-[42rem] gap-4 text-sm"
    >
      <header className="flex min-w-0 flex-wrap items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-500/12 text-amber-800 dark:text-amber-300">
          <FilePenLine className="size-[19px]" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">Studio · 작업실 문서</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
            배포 안내
          </h3>
        </div>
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
              <p
                role="status"
                className="text-[13px]/5 break-keep text-muted-foreground"
              >
                {selection && selection.version !== latest
                  ? "비교 중에 최신본이 바뀌었어요. 다시 선택해 주세요."
                  : choice === "draft"
                    ? "내 초안으로 팀의 최신본을 덮어써요."
                    : choice === "latest"
                      ? "팀의 최신본으로 내 초안을 교체해요."
                      : "저장할 버전을 선택해 주세요."}
              </p>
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
