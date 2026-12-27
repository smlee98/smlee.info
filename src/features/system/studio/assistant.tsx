"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  Paperclip,
  RotateCcw,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ChatAttachment } from "@/components/ui/chat-content"
import { PromptInput } from "@/components/ui/chat-input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Textarea } from "@/components/ui/textarea"

import { BriefSuggestions } from "../blocks/composer"
import { waitForStep } from "../blocks/execution"
import { OperationSummary } from "../blocks/tool-history"
import { compose, dayName, prompts, reference } from "./data"
import { DraftEditor, status } from "./draft"
import {
  currentDraft,
  dirty,
  hasRevision,
  versionOf,
  type Draft,
} from "./model"
import type { Studio } from "./use-studio"

function SourceInput({
  studio,
  working,
  busy,
  onDraft,
}: {
  studio: Studio
  working: boolean
  busy: (v: boolean) => void
  onDraft: () => void
}) {
  const { state, dispatch } = studio
  const doc = state.document
  const input = useRef<HTMLTextAreaElement>(null)
  const pending = useRef<AbortController | null>(null)
  const [message, announce] = useState<
    string | { version: number; question: string }
  >("")
  const feedback =
    typeof message === "string"
      ? message
      : message.version === versionOf(doc) &&
          currentDraft(doc).question === message.question
        ? "새 초안을 준비했어요."
        : ""
  function ask(text: string) {
    announce("")
    dispatch({ type: "question", text: text.slice(0, 800) })
  }
  function recoverFocus() {
    requestAnimationFrame(() => {
      if (document.activeElement === document.body)
        input.current?.focus({ preventScroll: true })
    })
  }
  const valid = doc.attachment === "guide"
  const attach = (value: Draft["attachment"]) => {
    dispatch({ type: "attach", value })
    announce("")
  }
  useEffect(() => () => pending.current?.abort(), [])
  async function generate(question: string) {
    if (!valid) {
      announce("먼저 예시 파일을 추가해 주세요.")
      return
    }
    if (pending.current || dirty(doc)) return
    if (!hasRevision(doc, compose(question))) {
      announce(
        "현재 초안과 같은 문장이에요. 요청을 바꾸거나 문장을 직접 수정해 주세요."
      )
      return
    }
    const controller = new AbortController()
    pending.current = controller
    busy(true)
    announce("가입 정책과 도움말을 대조하고 있어요.")
    try {
      await waitForStep(750, controller.signal)
      dispatch({
        type: "generate",
        version: versionOf(doc),
        taskId: doc.taskId,
        question,
      })
      // Only acknowledge a matching revision actually accepted by the reducer.
      announce({ version: versionOf(doc) + 1, question })
    } catch {
      if (!controller.signal.aborted)
        announce("초안을 만들지 못했어요. 다시 시도해 주세요.")
    } finally {
      if (pending.current === controller && !controller.signal.aborted) {
        busy(false)
        pending.current = null
        recoverFocus()
      }
    }
  }
  return (
    <section aria-label="초안 작성" className="grid min-w-0 gap-3">
      <div>
        <p className="mt-1 text-[13px]/5 break-keep text-muted-foreground">
          예시 파일을 추가하고 원하는 문체를 알려 주세요. 실제 파일은 쓰지
          않아요.
        </p>
      </div>
      <BriefSuggestions
        options={prompts}
        disabled={working}
        fillPrompt={(text) => {
          ask(text)
          input.current?.focus()
        }}
      />
      <PromptInput
        inputRef={input}
        label="안내 문구를 어떻게 바꿀까요?"
        value={doc.question}
        onValueChange={ask}
        onSend={generate}
        disabled={working}
        streaming={working}
        sendDisabled={dirty(doc) || doc.attachment === "expired"}
        onStop={() => {
          pending.current?.abort()
          pending.current = null
          busy(false)
          announce("작성을 멈췄어요. 질문은 남겨 뒀어요.")
          recoverFocus()
        }}
        leadingTools={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                disabled={working}
                size="sm"
                variant="ghost"
                className="gap-1 px-2 text-xs"
              >
                <Paperclip aria-hidden />
                {doc.attachment ? "파일 교체" : "예시 파일 추가"}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuItem onSelect={() => attach("guide")}>
                가입 안내 원칙.pdf
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => attach("expired")}>
                이전 정책.pdf · 만료됨
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        {doc.attachment && (
          <ChatAttachment
            className="w-full"
            name={valid ? "가입 안내 원칙.pdf" : "이전 정책.pdf"}
            description={valid ? "가입 정책 · 고객 지원 안내" : undefined}
            error={
              valid ? undefined : "사용 기한이 지났어요. 파일을 교체해 주세요."
            }
            onRemove={
              working
                ? undefined
                : () => {
                    attach(null)
                    input.current?.focus()
                  }
            }
          />
        )}
      </PromptInput>
      <div
        role="status"
        className="min-w-0 text-[13px]/5 break-keep text-muted-foreground"
      >
        {dirty(doc)
          ? "문장 수정을 저장하거나 취소한 뒤 작성해 주세요."
          : feedback}
      </div>
      {!working && currentDraft(doc).question && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-fit"
          onClick={onDraft}
        >
          새 초안 보기
          <ArrowRight aria-hidden />
        </Button>
      )}
    </section>
  )
}

function Decision({ studio, working }: { studio: Studio; working: boolean }) {
  const { state, dispatch, navigate } = studio
  const doc = state.document
  const { phase, taskId, requested } = doc
  const subject = state.tasks.find((t) => t.id === taskId)!
  const version = versionOf(doc)
  const heading = useRef<HTMLHeadingElement>(null)
  const reason = useRef<HTMLTextAreaElement>(null)
  const retainedReason = !!doc.reason.trim() && doc.reasonVersion !== version
  const [decline, setDecline] = useState(!!doc.reason && !retainedReason)
  const unsent = Boolean(doc.question.trim() || doc.reason.trim())
  const locked = working || dirty(doc)
  const expired = requested !== undefined && requested !== version
  function decide(type: "request" | "approve" | "reject" | "retry") {
    if (locked) return
    dispatch({ type, taskId, version })
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
  }
  if (dirty(doc))
    return (
      <p
        role="status"
        className="text-[13px]/5 break-keep text-muted-foreground"
      >
        {!hasRevision(doc)
          ? "문장을 수정하거나 수정을 취소해 주세요."
          : requested === version
            ? "수정 중 · 저장하면 v" + version + " 승인 요청이 만료돼요."
            : "수정 중 · 문장을 저장한 뒤 검토해 주세요."}
      </p>
    )
  return (
    <section
      aria-label="배포 결정"
      className="grid gap-3 border-t border-border/70 pt-5"
    >
      <h3
        tabIndex={-1}
        ref={heading}
        className="flex items-center gap-1.5 text-sm font-semibold outline-none"
        aria-live="polite"
      >
        {phase === "complete" && (
          <CheckCircle2
            aria-hidden
            className="size-4 text-emerald-600 dark:text-emerald-400"
          />
        )}
        {status[phase]} · v{version}
      </h3>
      <p className="text-[13px]/5 break-keep text-muted-foreground">
        {phase === "complete"
          ? "인증 화면에 안내 문구 두 문장을 반영했어요. 실제 서비스에는 영향을 주지 않아요."
          : phase === "running"
            ? "승인했어요. 시연용 인증 화면에 반영하고 있어요."
            : phase === "returned"
              ? "수정 사유를 확인하고 새 버전으로 저장해 주세요."
              : "회원가입 안내의 인증 화면에 이 두 문장을 반영해요. 외부로 전송하지 않는 모의 실행이에요."}
      </p>
      {expired && phase === "editing" && (
        <p className="text-[13px] text-muted-foreground">
          v{requested} 승인 요청은 만료됐어요. 새 버전으로 다시 요청해 주세요.
        </p>
      )}
      {phase === "editing" && (
        <Button
          type="button"
          disabled={locked}
          onClick={() => decide("request")}
        >
          승인 요청
        </Button>
      )}
      {retainedReason && (phase === "editing" || phase === "requested") && (
        <div className="grid gap-2 rounded-xl bg-muted p-3 text-[13px]/5">
          <p className="text-muted-foreground">
            {doc.reasonVersion ? "v" + doc.reasonVersion : "이전 버전"}에서
            보내지 않은 수정 사유예요.
          </p>
          <p className="wrap-anywhere whitespace-pre-wrap">{doc.reason}</p>
          <div className="flex flex-wrap justify-end gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={working}
              onClick={() => {
                dispatch({ type: "reason", text: "" })
                heading.current?.focus()
              }}
            >
              사유 지우기
            </Button>
            {phase === "requested" && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={working}
                onClick={() => {
                  dispatch({ type: "reason", text: doc.reason })
                  setDecline(true)
                  requestAnimationFrame(() => reason.current?.focus())
                }}
              >
                이번 버전에 가져오기
              </Button>
            )}
          </div>
        </div>
      )}
      {((phase === "requested" && !decline && !retainedReason) ||
        phase === "failed") &&
        unsent && (
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-muted px-3 py-2 text-[13px]/5 break-keep">
            <p>보내지 않은 입력이 있어요. 먼저 마무리하거나 지워 주세요.</p>
            <Button
              variant="secondary"
              size="sm"
              type="button"
              disabled={working}
              onClick={() => {
                dispatch({ type: "question", text: "" })
                dispatch({ type: "reason", text: "" })
                heading.current?.focus()
              }}
            >
              보내지 않은 입력 지우기
            </Button>
          </div>
        )}
      {phase === "requested" &&
        !retainedReason &&
        (decline ? (
          <form
            className="grid gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              if (doc.reason.trim()) decide("reject")
            }}
          >
            <Textarea
              ref={reason}
              aria-label="수정 사유"
              placeholder="어떤 점을 고치면 좋을까요?"
              maxLength={400}
              value={doc.reason}
              onChange={(e) =>
                dispatch({ type: "reason", text: e.target.value })
              }
            />
            <div className="flex flex-wrap items-center justify-end gap-2">
              <Button
                variant="ghost"
                type="button"
                onClick={() => {
                  setDecline(false)
                  heading.current?.focus()
                }}
              >
                취소
              </Button>
              <Button type="submit" disabled={locked || !doc.reason.trim()}>
                수정 요청 보내기
              </Button>
            </div>
          </form>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={locked}
              onClick={() => {
                setDecline(true)
                requestAnimationFrame(() => reason.current?.focus())
              }}
            >
              수정 요청
            </Button>
            <Button
              type="button"
              disabled={locked || unsent}
              onClick={() => decide("approve")}
            >
              승인하고 반영
            </Button>
          </div>
        ))}
      {phase === "failed" && (
        <>
          <p role="alert" className="text-sm text-destructive">
            반영하지 못했어요. 초안과 출처는 그대로예요.
          </p>
          <Button
            type="button"
            disabled={locked || unsent}
            onClick={() => decide("retry")}
          >
            <RotateCcw aria-hidden />
            다시 시도
          </Button>
        </>
      )}
      {phase === "complete" && (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              navigate("kanban", {
                scope: "all",
                filter: null,
                lane: subject.lane,
              })
            }
          >
            보드에서 보기
          </Button>
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate("scenario-dashboard")}
          >
            대시보드로
          </Button>
        </div>
      )}
    </section>
  )
}

function ReviewHistory({ studio }: { studio: Studio }) {
  const { document: doc, events } = studio.state
  const log = events.filter((e) => e.taskId === doc.taskId && e.version)
  return (
    <details className="group/log min-w-0 border-t border-border/65 pt-2">
      <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-1 rounded-lg text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        버전과 실행 기록{" "}
        <ChevronDown className="size-4 group-open/log:rotate-180" aria-hidden />
      </summary>
      <ol className="grid gap-1.5">
        {doc.versions.map((draft, i) => (
          <li key={i}>
            <details className="rounded-xl bg-muted/70 p-2.5 text-[13px]/5 wrap-anywhere">
              <summary className="cursor-pointer font-medium">
                v{i + 1} ·{" "}
                {i === doc.versions.length - 1
                  ? "최신"
                  : log.some((e) => e.version === i + 1 && e.kind === "reject")
                    ? "수정 요청"
                    : log.some(
                          (e) => e.kind === "request" && e.version === i + 1
                        )
                      ? "승인 만료"
                      : "이전 버전"}
              </summary>
              {draft.question && (
                <p className="mt-2 text-muted-foreground">{draft.question}</p>
              )}
              {draft.lines.map((line, n) => (
                <p key={n} className="mt-2">
                  {line}
                </p>
              ))}
            </details>
          </li>
        ))}
      </ol>
      <ol aria-label="실행 기록" className="mt-3 grid gap-3">
        {log.map((entry, i) => (
          <li key={i} className="grid gap-1 text-[13px]">
            <div className="flex items-center gap-2">
              <OperationSummary
                title={entry.title + " · v" + entry.version}
                index={i}
                state={
                  entry.kind === "failure"
                    ? "error"
                    : entry.kind === "approve" &&
                        i === log.length - 1 &&
                        doc.phase === "running"
                      ? "running"
                      : "complete"
                }
              />
            </div>
            <p className="ps-5 text-xs/5 wrap-anywhere text-muted-foreground">
              {entry.detail}
            </p>
          </li>
        ))}
      </ol>
    </details>
  )
}

export function Assistant({ studio }: { studio: Studio }) {
  const { state, navigate } = studio
  const doc = state.document
  const task = state.tasks.find((t) => t.id === doc.taskId)!
  const [working, busy] = useState(false)
  const draft = useRef<HTMLDivElement>(null)
  const reason = state.events.findLast((e) => e.kind === "reject")?.detail
  function seeDraft() {
    draft.current?.focus({ preventScroll: true })
    draft.current?.scrollIntoView({ block: "nearest" })
  }
  return (
    <div className="grid min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-5 @min-[34rem]/studio:px-6">
        <div className="grid gap-1.5">
          <h2 className="text-xl font-semibold tracking-tight">{task.label}</h2>
          <p className="text-[13px] text-muted-foreground">
            {task.owner === "미정" ? "담당 미정" : task.owner} ·{" "}
            {dayName(task.due)} 마감
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() =>
            navigate("kanban", {
              item: task.id,
              lane: task.lane,
              filter: null,
              scope: studio.params.day === task.day ? null : "all",
            })
          }
        >
          작업 상세 <ArrowRight aria-hidden />
        </Button>
      </div>
      <div className="grid min-w-0 items-start gap-7 p-4 pt-5 @min-[34rem]/studio:p-6 @min-[46rem]/studio:grid-cols-[minmax(15rem,1fr)_minmax(0,1.52fr)] @min-[46rem]/studio:grid-rows-[auto_1fr]">
        <div className="grid min-w-0 gap-5">
          <p className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
            <FileText aria-hidden className="size-4 shrink-0" />{" "}
            {reference.map((r) => r.title).join(" · ")}
          </p>
          {doc.phase !== "complete" && doc.phase !== "running" && (
            <details
              className="group/source"
              open={
                doc.phase === "editing" ||
                doc.phase === "returned" ||
                !!doc.question.trim() ||
                working
              }
            >
              <summary className="mb-1 flex min-h-9 cursor-pointer list-none items-center justify-between gap-1 rounded-lg text-sm font-semibold focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                자료로 다시 작성{" "}
                <ChevronDown
                  aria-hidden
                  className="size-4 group-open/source:rotate-180"
                />
              </summary>
              <SourceInput
                studio={studio}
                working={working}
                busy={busy}
                onDraft={seeDraft}
              />
            </details>
          )}
        </div>
        <div
          ref={draft}
          tabIndex={-1}
          aria-label="최신 초안"
          role="region"
          className="grid min-w-0 scroll-mt-32 gap-4 outline-none @min-[46rem]/studio:col-start-2 @min-[46rem]/studio:row-span-2 @min-[46rem]/studio:row-start-1 @min-[46rem]/studio:border-s @min-[46rem]/studio:border-border/60 @min-[46rem]/studio:ps-6"
        >
          {doc.phase === "returned" && (
            <p className="rounded-xl bg-muted p-3 text-sm/6 wrap-anywhere">
              수정 사유 · {reason}
            </p>
          )}
          <DraftEditor studio={studio} compare locked={working} />
          <Decision key={versionOf(doc)} studio={studio} working={working} />
        </div>
        <ReviewHistory studio={studio} />
      </div>
    </div>
  )
}
