"use client"

import { useEffect, useId, useRef, useState } from "react"
import {
  ArrowRight,
  Check,
  FileText,
  Play,
  RotateCcw,
  Workflow,
} from "lucide-react"

import {
  AgentProgress,
  ApprovalCard,
  type WorkStatus,
} from "@/components/ui/agent-progress"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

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

export default function Example({ onShare, onUndo }: ExecutionProps = {}) {
  const title = useId()
  const receiptRegion = useRef<HTMLParagraphElement>(null)
  const operation = useRef<AbortController | null>(null)
  const attempts = useRef(0)
  const [phase, setPhase] = useState<Phase>("idle")
  const [stepsOpen, setStepsOpen] = useState(true)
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
      data-block-preview="execution"
      className="studio-block grid max-w-[26rem] gap-3.5 p-3.5 @min-[20rem]:gap-4 @min-[20rem]:p-5"
    >
      <header className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className="studio-block-icon grid">
          <Workflow className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={title} className="text-base/5 font-semibold tracking-tight">
            배포 노트 자동화
          </h3>
          <p className="mt-0.5 text-xs/4 text-muted-foreground">
            Studio 작업실
          </p>
        </div>
        {demo && <Badge variant="secondary">시연</Badge>}
      </header>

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
              phase === "drafting" ? "running" : ready ? "complete" : "pending",
          },
          { id: "share", label: "검토 후 작업실에 공유", status: reviewStatus },
        ]}
      />

      <div className="grid min-w-0 gap-2.5">
        <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-2.5 rounded-2xl border border-border/70 bg-muted/30 p-2.5">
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
            <p className="text-[13px]/5 font-semibold tracking-tight">
              {draftTitle}
            </p>
            {ready && (
              <p className="mt-0.5 text-xs leading-5 break-keep text-muted-foreground">
                {summary}
              </p>
            )}
            {(phase === "review" || receipt?.scope === "full") && (
              <p className="text-xs leading-5 break-keep text-muted-foreground">
                {guidance}
              </p>
            )}
          </div>
        </div>
        <p
          ref={receiptRegion}
          tabIndex={-1}
          role="status"
          className="text-xs/5 break-keep text-muted-foreground focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {phase === "idle"
            ? "초안을 확인하고 승인한 뒤에만 공유해요."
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
    </section>
  )
}
