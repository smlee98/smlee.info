"use client"

import { useEffect, useId, useRef, useState } from "react"
import {
  ArrowRight,
  Check,
  CircleHelp,
  FileText,
  LockKeyhole,
  Play,
  RotateCcw,
} from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import {
  AgentProgress,
  ApprovalCard,
  type WorkStatus,
} from "@/components/ui/agent-progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatTool } from "@/components/ui/chat-content"
import { CodeBlock } from "@/components/ui/chat-format"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

type Phase =
  | "idle"
  | "reading"
  | "drafting"
  | "review"
  | "saved"
  | "rejected"
  | "stopped"
  | "undone"
type Scope = "summary" | "full"
type Receipt = { scope: Scope; title: string; content: string }
type ExecutionProps = {
  onShare?: (draft: Receipt, signal: AbortSignal) => Promise<void>
  onUndo?: (draft: Receipt, signal: AbortSignal) => Promise<void>
}

const draftTitle = "최근 배송지 개선"
const summary = "이제 주문서에서 최근 배송지를 바로 선택할 수 있어요."
const guidance = "다른 주소를 쓰려면 결제 전에 배송지 변경을 눌러 주세요."
const options = [
  {
    id: "summary",
    label: "요약만 공유",
    description: "변경 사항을 한 문장으로 남겨요.",
  },
  {
    id: "full",
    label: "초안 전체 공유",
    description: "이용 방법도 함께 남겨요.",
  },
]

export function waitForStep(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const abort = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort)
      resolve()
    }, ms)
    signal.addEventListener("abort", abort, { once: true })
  })
}

export default function Example({
  onShare,
  onUndo,
  entry,
  lookup,
}: ExecutionProps & {
  entry?: "tool-history" | "approval-card"
  lookup?: Lookup
} = {}) {
  const title = useId()
  const receiptRegion = useRef<HTMLParagraphElement>(null)
  const operation = useRef<AbortController | null>(null)
  const attempts = useRef(0)
  const [phase, setPhase] = useState<Phase>(entry ? "review" : "idle")
  const [historyOpen, setHistoryOpen] = useState(entry === "tool-history")
  const [stepsOpen, setStepsOpen] = useState(false)
  const [receipt, setReceipt] = useState<Receipt>()
  const [shareFailed, setShareFailed] = useState(false)
  const [undoing, setUndoing] = useState(false)
  const [undoError, setUndoError] = useState(false)
  const demo = !onShare
  const working = phase === "reading" || phase === "drafting"
  const ready = ["review", "saved", "rejected", "undone"].includes(phase)

  useEffect(() => () => operation.current?.abort(), [])

  function cancel() {
    operation.current?.abort()
    operation.current = null
    setPhase("stopped")
  }

  async function prepare() {
    if (operation.current) return
    const controller = new AbortController()
    operation.current = controller
    const { signal } = controller
    attempts.current = 0
    setReceipt(undefined)
    setShareFailed(false)
    setUndoError(false)
    setStepsOpen(true)
    setPhase("reading")
    try {
      await waitForStep(550, signal)
      setPhase("drafting")
      await waitForStep(650, signal)
      setPhase("review")
      setStepsOpen(false)
    } catch {
      if (!signal.aborted) setPhase("stopped")
    } finally {
      if (operation.current === controller) operation.current = null
    }
  }

  async function decide(scope: string | null) {
    if (operation.current || phase !== "review") return
    if (scope === null) {
      setPhase("rejected")
      return
    }
    if (scope !== "summary" && scope !== "full") return
    const controller = new AbortController()
    operation.current = controller
    setShareFailed(false)
    const draft: Receipt = {
      scope,
      title: draftTitle,
      content: scope === "summary" ? summary : summary + "\n" + guidance,
    }
    try {
      if (onShare) {
        await onShare(draft, controller.signal)
      } else {
        await waitForStep(400, controller.signal)
        if (attempts.current++ === 0) {
          throw new Error("Simulated local write failure")
        }
      }
      controller.signal.throwIfAborted()
      setReceipt(draft)
      setPhase("saved")
    } catch (error) {
      if (operation.current === controller && !controller.signal.aborted)
        setShareFailed(true)
      throw error
    } finally {
      if (operation.current === controller) operation.current = null
    }
  }

  async function undo() {
    if (!receipt || operation.current) return
    const controller = new AbortController()
    operation.current = controller
    setUndoing(true)
    setUndoError(false)
    try {
      await onUndo?.(receipt, controller.signal)
      controller.signal.throwIfAborted()
      setReceipt(undefined)
      setPhase("undone")
    } catch {
      if (!controller.signal.aborted) setUndoError(true)
    } finally {
      if (operation.current === controller) {
        operation.current = null
        if (!controller.signal.aborted) setUndoing(false)
      }
    }
  }

  useEffect(() => {
    if (document.activeElement === document.body && phase !== "idle") {
      receiptRegion.current?.focus({ preventScroll: true })
    }
  }, [phase])

  const stopped =
    phase === "stopped" || phase === "rejected" || phase === "undone"
  const status: WorkStatus = working
    ? "running"
    : phase === "saved"
      ? "complete"
      : stopped
        ? "stopped"
        : phase === "review" && shareFailed
          ? "error"
          : "pending"
  const reviewStatus: WorkStatus =
    phase === "review" && !shareFailed
      ? "running"
      : status === "running"
        ? "pending"
        : status

  return (
    <section
      aria-labelledby={title}
      data-block-preview={entry ?? "execution"}
      className="mx-auto grid w-full max-w-[38rem] min-w-0 gap-4 py-4 [&_button]:min-h-11"
    >
      <header className="flex min-w-0 items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <h3 id={title} className="text-xl/7 font-semibold tracking-tight">
            배포 노트 자동화
          </h3>
          <p className="mt-0.5 text-xs/4 text-muted-foreground">
            Studio 작업실
          </p>
        </div>
        {demo && <Badge variant="secondary">예시 데이터</Badge>}
      </header>
      <div className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-primary duration-200 motion-safe:transition-[width]"
              style={{
                width:
                  (phase === "saved"
                    ? 100
                    : ready
                      ? 66
                      : phase === "drafting"
                        ? 33
                        : 0) + "%",
              }}
            />
          </div>
          <Button
            variant="ghost"
            onClick={() => setStepsOpen(!stepsOpen)}
            aria-expanded={stepsOpen}
          >
            {stepsOpen ? "단계 접기" : "단계 보기"}
          </Button>
        </div>
        {stepsOpen && (
          <AgentProgress
            className="mb-0"
            label="배포 노트 준비"
            open={stepsOpen}
            onOpenChange={setStepsOpen}
            status={status}
            steps={[
              {
                id: "collect",
                label: "변경 내역 모으기",
                status:
                  phase === "reading"
                    ? "running"
                    : phase === "drafting" || ready
                      ? "complete"
                      : "pending",
              },
              {
                id: "draft",
                label: "배포 노트 작성",
                status:
                  phase === "drafting"
                    ? "running"
                    : ready
                      ? "complete"
                      : "pending",
              },
              {
                id: "share",
                label: "검토 후 작업실에 공유",
                status: reviewStatus,
              },
            ]}
          />
        )}
      </div>{" "}
      <div className="grid min-w-0 gap-3">
        {phase === "idle" && (
          <div className="border-y border-border py-3">
            <p className="text-sm text-muted-foreground">
              이번에 공유할 변경 내용
            </p>
            <p className="mt-1 text-[22px]/8 font-semibold tracking-tight">
              {draftTitle}
            </p>
            <p className="mt-2 text-sm/6">{summary}</p>
            <p className="mt-3 text-sm text-primary">
              팀 작업실에 읽기 권한으로 공유해요.
            </p>
          </div>
        )}{" "}
        {ready && (
          <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 border-y border-border py-4">
            <span
              aria-hidden
              className="grid size-8 place-items-center rounded-lg border border-border/70 bg-card text-muted-foreground"
            >
              {phase === "saved" ? (
                <Check className="size-4" />
              ) : (
                <FileText className="size-4" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs/4 font-medium text-muted-foreground">
                {receipt ? "팀 작업실 · 공유됨" : "배포 노트 초안"}
              </p>
              <p className="text-lg/7 font-semibold tracking-tight">
                {draftTitle}
              </p>
              <p className="mt-1 text-sm leading-6 break-keep text-muted-foreground">
                {summary}
              </p>
              {(phase === "review" || receipt?.scope === "full") && (
                <p className="text-sm leading-6 break-keep text-muted-foreground">
                  {guidance}
                </p>
              )}
            </div>
          </div>
        )}
        <p
          ref={receiptRegion}
          tabIndex={-1}
          role="status"
          className="text-sm/6 break-keep text-muted-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {phase === "idle"
            ? "팀 작업실에 공유할 배포 노트를 준비해요. 초안을 확인하고 승인한 뒤에만 공유해요."
            : working
              ? "변경 내역을 배포 노트로 정리하고 있어요."
              : phase === "review"
                ? shareFailed
                  ? "아직 공유하지 않았어요. 같은 선택으로 다시 시도할 수 있어요."
                  : "승인하면 팀 작업실에서 이 노트를 볼 수 있어요."
                : phase === "stopped"
                  ? "작업을 중단했어요. 공유된 내용은 없어요."
                  : phase === "rejected"
                    ? "공유하지 않았어요."
                    : phase === "undone"
                      ? "공유를 취소했어요."
                      : receipt?.scope === "full"
                        ? "초안 전체를 공유했어요."
                        : "요약을 공유했어요."}
        </p>
        {phase === "review" && (
          <p className="border-l-2 border-primary ps-3 text-sm/6">
            보낼 곳 · Studio 작업실
            <br />
            권한 · 팀원에게 읽기 허용
          </p>
        )}
        {phase === "review" ? (
          <ApprovalCard
            className="max-w-none border-0 bg-transparent p-0 sm:p-0"
            title="어디까지 공유할까요?"
            options={options}
            onDecision={decide}
          />
        ) : (
          <footer className="flex min-w-0 flex-wrap justify-end gap-2">
            {working ? (
              <Button
                size="sm"
                variant="secondary"
                type="button"
                onClick={cancel}
              >
                작업 중단
              </Button>
            ) : (
              <>
                {receipt && (demo || onUndo) && (
                  <Button
                    size="sm"
                    variant="secondary"
                    type="button"
                    loading={undoing}
                    onClick={() => void undo()}
                  >
                    공유 취소
                  </Button>
                )}
                <Button
                  size="sm"
                  type="button"
                  variant={receipt ? "ghost" : "default"}
                  disabled={undoing}
                  onClick={() => void prepare()}
                >
                  {phase === "idle" ? (
                    <Play aria-hidden className="size-3.5" />
                  ) : (
                    <RotateCcw aria-hidden className="size-3.5" />
                  )}
                  {phase === "idle" ? "작업 시작" : "다시 시작"}
                  {phase === "idle" && (
                    <ArrowRight aria-hidden className="size-3.5" />
                  )}
                </Button>
              </>
            )}
          </footer>
        )}
        {undoError && (
          <p role="alert" className="text-xs text-destructive">
            공유를 취소하지 못했어요. 다시 시도해 주세요.
          </p>
        )}
      </div>
      {ready && (
        <div className="border-t border-border pt-3">
          <Button
            variant="ghost"
            aria-expanded={historyOpen}
            onClick={() => setHistoryOpen(!historyOpen)}
          >
            실행 내역 {historyOpen ? "접기" : "보기"}
          </Button>
          {historyOpen && (
            <>
              <p className="py-3 text-sm/6">
                {draftTitle} ·{" "}
                {phase === "saved"
                  ? "공유 완료"
                  : phase === "rejected"
                    ? "공유 거절"
                    : shareFailed
                      ? "공유 실패"
                      : phase === "undone"
                        ? "공유 취소"
                        : "승인 대기"}
              </p>
              <ToolHistory lookup={lookup} />
            </>
          )}
        </div>
      )}
    </section>
  )
}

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
export type Lookup = (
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

function ToolHistory({ lookup = localLookup }: { lookup?: Lookup } = {}) {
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
      data-tool-history=""
      className="w-full max-w-[50rem] min-w-0"
    >
      <header className="flex items-center gap-2.5 border-b border-border/65 px-4 py-4 @min-[33rem]:px-5">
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
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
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
        </section>
      </div>
    </section>
  )
}
