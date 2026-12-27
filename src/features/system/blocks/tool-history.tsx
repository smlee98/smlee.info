"use client"

import { useEffect, useId, useRef, useState } from "react"
import { CircleHelp, LockKeyhole, RotateCcw, Wrench } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatTool } from "@/components/ui/chat-content"
import { CodeBlock } from "@/components/ui/chat-format"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const operations = [
  {
    id: "drafts",
    title: "변경 내역 찾기",
    tool: "find_changes",
    filter: "ready",
  },
  {
    id: "schedule",
    title: "배포 일정 확인",
    tool: "find_schedule",
    filter: "next_release",
  },
] as const
type Operation = (typeof operations)[number]["id"]
type Lookup = (
  operation: Operation,
  signal: AbortSignal
) => Promise<{ count: number }>
type Result =
  { state: "complete"; count: number } | { state: "running" | "error" }
const initial: Record<Operation, Result> = {
  drafts: { state: "complete", count: 3 },
  schedule: { state: "error" },
}

function localLookup(_: Operation, signal: AbortSignal) {
  return new Promise<{ count: number }>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancel)
      resolve({ count: 1 })
    }, 480)
    function cancel() {
      clearTimeout(timer)
      reject(signal.reason)
    }
    signal.addEventListener("abort", cancel, { once: true })
  })
}

export function OperationSummary({
  index,
  title,
  state,
}: {
  index: number
  title: string
  state: Result["state"]
}) {
  return (
    <>
      <span className="text-xs text-muted-foreground tabular-nums">
        {String(index + 1).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1 text-start">{title}</span>
      <Badge
        variant={state === "error" ? "outline" : "secondary"}
        className={
          state === "error"
            ? "border-red-500/30 text-red-700 dark:text-red-300"
            : ""
        }
      >
        {state === "complete"
          ? "완료"
          : state === "running"
            ? "확인 중"
            : "실패"}
      </Badge>
    </>
  )
}

export default function Example({
  lookup = localLookup,
}: { lookup?: Lookup } = {}) {
  const id = useId()
  const toastOptions = useToastOptions()
  const [operation, choose] = useState<Operation>("schedule")
  const [part, switchPart] = useState("response")
  const [failedOnly, filterFailed] = useState(false)
  const [expanded, expand] = useState(false)
  const [results, setResults] = useState(initial)
  const request = useRef<AbortController>(null)
  const retryButton = useRef<HTMLButtonElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)
  useEffect(() => () => request.current?.abort(), [])
  const selected = operations.find(({ id }) => id === operation)!
  const result = results[operation]
  const busy = result.state === "running"
  const complete = result.state === "complete"
  // Use explicit output fields. Never hand raw tool payloads or errors to CodeBlock.
  const input = JSON.stringify(
    { tool: selected.tool, filter: selected.filter, access_token: "[가림]" },
    null,
    2
  )
  const diagnostic = lookup === localLookup && expanded && !complete && !busy
  const output = JSON.stringify(
    complete
      ? { status: "ok", matched: result.count }
      : {
          status: "unavailable",
          retryable: true,
          ...(diagnostic && {
            operation: selected.tool,
            reason:
              "다음 배포 일정이 있는 팀 캘린더에서 제시간에 응답을 받지 못했어요. 다른 작업은 다시 실행하지 않아도 돼요.",
            retry: { filter: selected.filter, scope: "selected_operation" },
          }),
        },
    null,
    2
  )
  const message = busy
    ? "배포 일정을 다시 확인하고 있어요."
    : complete
      ? `관련 기록 ${result.count}건을 찾았어요.`
      : diagnostic
        ? "팀 캘린더의 응답이 늦어요. 일정만 다시 확인해 주세요."
        : "일정을 불러오지 못했어요. 다시 시도해 보세요."
  async function retry() {
    if (request.current || result.state !== "error") return
    const controller = new AbortController()
    request.current = controller
    setResults((previous) => ({
      ...previous,
      [operation]: { state: "running" },
    }))
    try {
      const payload = await lookup(operation, controller.signal)
      if (!Number.isSafeInteger(payload.count) || payload.count < 0)
        throw new Error("Invalid lookup result")
      if (!controller.signal.aborted) {
        const restoreFocus = document.activeElement === retryButton.current
        filterFailed(false)
        expand(false)
        setResults((previous) => ({
          ...previous,
          [operation]: { state: "complete", count: payload.count },
        }))
        if (restoreFocus)
          requestAnimationFrame(() => {
            if (document.activeElement === document.body)
              feedback.current?.focus({ preventScroll: true })
          })
      }
    } catch {
      if (!controller.signal.aborted)
        setResults((previous) => ({
          ...previous,
          [operation]: { state: "error" },
        }))
    } finally {
      if (request.current === controller) request.current = null
    }
  }
  return (
    <section
      aria-labelledby={id + "-title"}
      data-block-preview="tool-history"
      className="studio-block max-w-[50rem]"
    >
      <header className="flex items-center gap-2.5 border-b border-border/65 px-4 py-4 @min-[33rem]:px-5">
        <span className="studio-block-icon grid">
          <Wrench className="size-4" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3
            id={id + "-title"}
            className="text-base/5 font-semibold tracking-tight"
          >
            도구 호출 내역
          </h3>
          <p className="mt-0.5 text-xs/4 text-muted-foreground">
            배포 노트 자동화 · Studio
          </p>
        </div>
        <Badge variant="secondary">{operations.length}회</Badge>
      </header>
      <div className="grid min-w-0 @min-[38rem]:grid-cols-[.85fr_1.35fr]">
        <div className="min-w-0 px-4 py-5 @min-[33rem]:px-5">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1">
            <p className="text-xs font-medium text-muted-foreground">
              도구 호출 순서
            </p>
            <Button
              type="button"
              size="xs"
              aria-pressed={failedOnly}
              variant={failedOnly ? "secondary" : "ghost"}
              disabled={results.schedule.state !== "error"}
              onClick={() => {
                if (!failedOnly) {
                  choose("schedule")
                  switchPart("response")
                }
                filterFailed(!failedOnly)
              }}
            >
              실패만
            </Button>
          </div>
          <ol className="space-y-2">
            {operations.map(({ id: key, title }, index) =>
              failedOnly && results[key].state === "complete" ? null : (
                <li key={key}>
                  <Button
                    type="button"
                    aria-controls={id + "-detail"}
                    aria-pressed={operation === key}
                    variant="ghost"
                    className="min-h-10 w-full min-w-0 justify-start gap-2 rounded-xl border border-transparent px-2.5 text-[13px] aria-pressed:border-border aria-pressed:bg-muted/60 [&_[data-slot=button-label]]:w-full"
                    onClick={() => {
                      expand(false)
                      choose(key)
                      switchPart("response")
                    }}
                  >
                    <OperationSummary
                      index={index}
                      title={title}
                      state={results[key].state}
                    />
                  </Button>
                </li>
              )
            )}
          </ol>
          <div className="mt-3">
            <ChatTool name="도구 사용 범위">
              변경 내역과 배포 일정만 읽어요. 문서를 수정하거나 공유하지 않아요.
            </ChatTool>
          </div>
        </div>
        <section
          id={id + "-detail"}
          aria-label="호출 상세"
          className="min-w-0 rounded-b-[22px] border-t border-border/65 bg-muted/30 px-4 py-5 @min-[33rem]:px-5 @min-[38rem]:rounded-bl-none @min-[38rem]:border-s @min-[38rem]:border-t-0"
        >
          <Tabs
            value={part}
            onValueChange={switchPart}
            className="min-w-0 gap-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <TabsList aria-label="호출 데이터" className="h-8">
                <TabsTrigger value="request">입력</TabsTrigger>
                <TabsTrigger value="response">출력</TabsTrigger>
              </TabsList>
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <LockKeyhole className="size-3" aria-hidden />
                민감값 가림
              </span>
            </div>
            <TabsContent value="request" className="min-w-0">
              <CodeBlock
                key={operation}
                onCopySuccess={() =>
                  toast.success("코드를 복사했어요.", toastOptions("request"))
                }
                language="JSON"
                code={input}
                className="bg-card"
              />
            </TabsContent>
            <TabsContent value="response" className="min-w-0">
              {busy ? (
                <div
                  aria-hidden
                  className="grid min-h-[7.5rem] place-items-center rounded-[var(--ui-radius-control)] border border-border/70 bg-card text-sm text-muted-foreground"
                >
                  응답을 기다리고 있어요.
                </div>
              ) : (
                <CodeBlock
                  key={operation}
                  onCopySuccess={() =>
                    toast.success(
                      "코드를 복사했어요.",
                      toastOptions("response")
                    )
                  }
                  language="JSON"
                  code={output}
                  className="bg-card"
                />
              )}
            </TabsContent>
          </Tabs>
          {lookup === localLookup &&
            !busy &&
            !complete &&
            part === "response" && (
              <Button
                type="button"
                className="mt-1"
                size="xs"
                variant="ghost"
                aria-expanded={expanded}
                onClick={() => expand(!expanded)}
              >
                {expanded ? "오류 상세 접기" : "오류 상세 보기"}
              </Button>
            )}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p
              role="status"
              tabIndex={-1}
              ref={feedback}
              className="flex min-w-0 items-start gap-1.5 text-xs/5 break-keep text-muted-foreground"
            >
              {result.state === "error" && (
                <CircleHelp
                  className="mt-0.5 size-3.5 shrink-0 text-red-700 dark:text-red-300"
                  aria-hidden
                />
              )}
              {message}
            </p>
            {operation === "schedule" && !complete && (
              <Button
                type="button"
                variant="secondary"
                ref={retryButton}
                size="sm"
                aria-disabled={result.state !== "error"}
                onClick={retry}
              >
                <RotateCcw className="size-3.5" aria-hidden />
                일정 다시 불러오기
              </Button>
            )}
          </div>
        </section>
      </div>
    </section>
  )
}
