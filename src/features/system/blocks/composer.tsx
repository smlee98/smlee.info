"use client"

import { useId, useRef, useState } from "react"
import { ArrowUpRight, FileText, Sparkles } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChatAttachment, ChatMessage } from "@/components/ui/chat-content"
import {
  ModelSelector,
  PromptInput,
  PromptSuggestion,
} from "@/components/ui/chat-input"
import {
  useAssistantStream,
  type AssistantAdapter,
  type AssistantAttachment,
} from "@/components/ui/use-assistant-stream"

const models = [
  {
    id: "fast",
    name: "Fast",
    description: "공유할 내용만 간결하게",
    group: "Compass",
  },
  {
    id: "review",
    name: "Review",
    description: "검토할 포인트까지 정리",
    group: "Compass",
  },
]

const briefs = [
  {
    label: "회의 내용 요약",
    prompt: "팀 공유용으로 회의 내용을 요약해 줘.",
    title: "주간 회의 요약",
    lines: [
      "주문서에 최근 배송지를 먼저 보여 주기로 했어요.",
      "수요일까지 디자인 시안을 공유하고, 금요일에 테스트 결과를 검토해요.",
    ],
    review: "검토할 점: 배송지가 두 개 이상일 때의 선택 흐름도 함께 확인해요.",
  },
  {
    label: "배포 공지 초안",
    prompt: "이번 주 배송지 개선 내용을 배포 공지로 정리해 줘.",
    title: "이번 주 배포 공지",
    lines: [
      "이제 주문서에서 최근 배송지를 바로 선택할 수 있어요.",
      "다른 주소를 쓰려면 결제 전에 배송지 변경을 눌러 주세요.",
    ],
    review:
      "공유 전 확인: 최근 배송지가 없는 신규 사용자의 안내 문구를 확인해요.",
  },
] as const

function wait(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const stop = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", stop)
      resolve()
    }, ms)
    signal.addEventListener("abort", stop, { once: true })
  })
}

const localAssistant: AssistantAdapter = {
  async *stream({ prompt, model }, signal) {
    yield { kind: "public-status", text: "예제 자료를 확인하고 있어요." }
    await wait(850, signal)
    const brief = prompt.includes("배포")
      ? briefs[1]
      : prompt.includes("회의")
        ? briefs[0]
        : undefined
    if (!brief) {
      yield {
        kind: "delta",
        text: "이곳에서는 준비된 회의 메모와 배포 내역을 사용해요. 아래 제안으로 초안을 만들어 보세요.",
      }
      return
    }
    yield { kind: "delta", text: brief.title + "\n" }
    for (const line of brief.lines) {
      await wait(480, signal)
      yield { kind: "delta", text: "\n" + line }
    }
    if (model === "review") {
      await wait(420, signal)
      yield { kind: "delta", text: "\n\n" + brief.review }
    }
  },
}

type ComposerProps = {
  /** Receives the request and attachment metadata, never the raw file contents. */
  adapter?: AssistantAdapter
}

export function BriefSuggestions({
  options,
  disabled,
  fillPrompt,
}: {
  options: readonly { label: string; prompt: string }[]
  disabled: boolean
  fillPrompt: (prompt: string) => void
}) {
  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {options.map((item) => (
          <PromptSuggestion
            key={item.label}
            disabled={disabled}
            className="min-h-8 gap-1.5 rounded-full px-2.5 py-1 text-xs"
            onClick={() => fillPrompt(item.prompt)}
          >
            {item.label}
            <ArrowUpRight
              aria-hidden
              className="size-3 text-muted-foreground"
            />
          </PromptSuggestion>
        ))}
      </div>
    </>
  )
}

export default function Example({
  adapter = localAssistant,
}: ComposerProps = {}) {
  const title = useId()
  const root = useRef<HTMLElement>(null)
  const upload = useRef<HTMLInputElement>(null)
  const [prompt, editPrompt] = useState<string | null>("")
  const [model, setModel] = useState("fast")
  const [files, setFiles] = useState<AssistantAttachment[]>([])
  const [fileNotice, setFileNotice] = useState("")
  const [sent, setSent] = useState("")
  const { reply, run, stop, retry } = useAssistantStream(adapter)
  const streaming = reply.phase === "streaming"
  const titleAndBody = reply.text.split("\n\n")
  const resultTitle =
    titleAndBody.length > 1 ? titleAndBody[0].trim() : undefined
  const lines = resultTitle ? titleAndBody.slice(1) : titleAndBody

  function fillPrompt(text: string) {
    editPrompt(text)
    root.current?.querySelector("textarea")?.focus()
  }

  return (
    <section
      ref={root}
      aria-labelledby={title}
      data-block-preview="composer"
      className="studio-block grid max-w-[26rem] gap-3.5 p-3.5 @min-[20rem]:gap-4 @min-[20rem]:p-5"
    >
      <header className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className="studio-block-icon grid">
          <Sparkles className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 id={title} className="text-base/5 font-semibold tracking-tight">
            문서 어시스턴트
          </h3>
          <p className="mt-0.5 text-xs/4 text-muted-foreground">
            Studio 작업실
          </p>
        </div>
        {adapter === localAssistant && <Badge variant="secondary">시연</Badge>}
      </header>

      <div className="grid min-h-[10rem] min-w-0 content-center gap-2">
        {sent ? (
          <div
            role="region"
            aria-label="최근 응답"
            className="max-h-64 min-w-0 space-y-2.5 overflow-auto overscroll-contain rounded-2xl border border-border/70 bg-muted/30 p-2.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            tabIndex={0}
          >
            <ChatMessage speaker="user">{sent}</ChatMessage>
            {reply.text && (
              <ChatMessage
                speaker="assistant"
                roleName="어시스턴트 초안"
                streaming={streaming}
              >
                {resultTitle && (
                  <p className="font-semibold tracking-tight">{resultTitle}</p>
                )}
                {lines.map(
                  (line, i) => line.trim() && <p key={i}>{line.trim()}</p>
                )}
              </ChatMessage>
            )}
            <p
              role="status"
              className="text-xs leading-5 text-muted-foreground"
            >
              {streaming
                ? reply.status
                : reply.phase === "stopped"
                  ? "응답을 중지했어요."
                  : reply.phase === "error"
                    ? "초안을 만들지 못했어요."
                    : "초안을 만들었어요."}
            </p>
            {(reply.phase === "stopped" || reply.phase === "error") && (
              <Button
                size="sm"
                variant="secondary"
                type="button"
                onClick={() => void retry()}
              >
                다시 시도
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <FileText aria-hidden className="size-3.5" /> 문서 작성 도구
              </div>
              <p className="text-xl/7 font-semibold tracking-[-0.035em] break-keep">
                무엇부터 정리할까요?
              </p>
              <p className="text-[13px]/5 break-keep text-muted-foreground">
                메모에서 팀에 공유할 초안을 만들어 보세요.
              </p>
            </div>
          </>
        )}
        <BriefSuggestions
          options={briefs}
          disabled={streaming}
          fillPrompt={fillPrompt}
        />
      </div>

      <div className="grid min-w-0 gap-1.5">
        <input
          hidden
          type="file"
          ref={upload}
          multiple
          aria-label="첨부할 파일 선택"
          onChange={(event) => {
            const incoming = Array.from(
              event.currentTarget.files ?? [],
              ({ name, size, type }) => ({ name, size, type })
            )
            if (!incoming.length) return
            const key = (file: AssistantAttachment) =>
              JSON.stringify([file.name, file.size, file.type])
            const combined = [
              ...new Map(
                [...files, ...incoming].map((file) => [key(file), file])
              ).values(),
            ]
            setFiles(combined.slice(0, 3))
            setFileNotice(
              combined.length > 3
                ? "파일은 한 번에 3개까지 첨부할 수 있어요."
                : ""
            )
            event.currentTarget.value = ""
          }}
        />
        <PromptInput
          label="초안을 요청해 보세요"
          value={prompt ?? (reply.phase === "error" ? sent : "")}
          onValueChange={editPrompt}
          streaming={streaming}
          onStop={() => {
            stop()
            root.current?.querySelector("textarea")?.focus()
          }}
          onSend={async (text) => {
            setSent(text)
            // A new edit takes precedence over a failed request's preserved draft.
            editPrompt(null)
            await run({ prompt: text, model, attachments: files })
          }}
          onAttach={streaming ? undefined : () => upload.current?.click()}
          leadingTools={
            <ModelSelector
              models={models}
              value={model}
              onValueChange={setModel}
            />
          }
        >
          {files.map((file, i) => (
            <ChatAttachment
              key={JSON.stringify([file.name, file.size, file.type])}
              name={file.name}
              className="w-full"
              description={
                Math.max(1, Math.ceil(file.size / 1024)).toLocaleString(
                  "ko-KR"
                ) + " KB · 파일 정보만"
              }
              onRemove={
                streaming
                  ? undefined
                  : () => {
                      setFiles((current) =>
                        current.filter((_, index) => index !== i)
                      )
                      setFileNotice("")
                      root.current?.querySelector("textarea")?.focus()
                    }
              }
            />
          ))}
        </PromptInput>
        {fileNotice && (
          <p role="status" className="text-xs text-destructive">
            {fileNotice}
          </p>
        )}
        {adapter === localAssistant && (
          <p className="text-xs/4 break-keep text-muted-foreground">
            예제 자료만 사용해요. 입력과 파일은 전송하지 않아요.
          </p>
        )}
      </div>
    </section>
  )
}
