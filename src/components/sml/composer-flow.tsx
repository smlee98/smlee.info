"use client"

import { useEffect, useId, useRef, useState } from "react"
import { ArrowUpRight } from "lucide-react"

import { useMediaQuery } from "@/hooks/use-media-query"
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
import {
  MicSelector,
  SpeechInput,
  VoiceVisualizer,
  type SpeechAdapter,
} from "@/components/ui/voice-input"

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
  entry,
  onSend,
}: ComposerProps & {
  entry?: "voice-query"
  onSend?: (question: string) => void | Promise<void>
} = {}) {
  const title = useId()
  const root = useRef<HTMLElement>(null)
  const upload = useRef<HTMLInputElement>(null)
  const [recording, setRecording] = useState(false)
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
      data-block-preview={entry ?? "composer"}
      className="mx-auto grid w-full max-w-[36rem] min-w-0 gap-4 py-4 [&_button]:min-h-11"
    >
      <header className="flex min-w-0 items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <h3 id={title} className="text-xl/7 font-semibold tracking-tight">
            {entry ? "음성으로 질문하기" : "문서 어시스턴트"}
          </h3>
        </div>
        {adapter === localAssistant && <Badge variant="secondary">시연</Badge>}
      </header>

      <div className="grid min-w-0 gap-3">
        {sent ? (
          <div
            role="region"
            aria-label="최근 응답"
            className="max-h-64 min-w-0 space-y-3 overflow-auto overscroll-contain border-l-2 border-primary py-1 ps-3 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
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
          <div className="space-y-1">
            <p className="text-xl/7 font-semibold tracking-[-0.035em] break-keep">
              무엇부터 정리할까요?
            </p>
            <p className="text-[13px]/5 break-keep text-muted-foreground">
              메모에서 팀에 공유할 초안을 만들어 보세요.
            </p>
          </div>
        )}
        <BriefSuggestions
          options={briefs}
          disabled={streaming || recording}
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
        <Dictation
          onRecording={setRecording}
          disabled={streaming}
          onTranscript={(text) =>
            fillPrompt([prompt?.trim(), text].filter(Boolean).join(" "))
          }
        />
        <PromptInput
          disabled={recording}
          label={entry ? "질문 내용" : "초안을 요청해 보세요"}
          value={prompt ?? (reply.phase === "error" ? sent : "")}
          onValueChange={editPrompt}
          streaming={streaming}
          onStop={() => {
            stop()
            root.current?.querySelector("textarea")?.focus()
          }}
          onSend={async (text) => {
            await onSend?.(text)
            setSent(text)
            // A new edit takes precedence over a failed request's preserved draft.
            editPrompt(null)
            if (!onSend) await run({ prompt: text, model, attachments: files })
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

const devices = [
  { id: "built-in", label: "내장 마이크" },
  { id: "headset", label: "헤드셋 마이크" },
]

type Capture = "idle" | "recording" | "converting"
function Meter({ phase, review }: { phase: Capture; review: boolean }) {
  const recording = phase === "recording"
  const reduced = useMediaQuery("(prefers-reduced-motion: reduce)")
  const meter = useRef<HTMLDivElement>(null)
  const since = useRef<number | null>(null)
  const [elapsed, setElapsed] = useState(0)
  const [level, setLevel] = useState(0.62)
  useEffect(() => {
    if (!recording) return
    const start = since.current ?? performance.now()
    since.current = start
    const timer = window.setInterval(
      () => {
        const ms = performance.now() - start
        setElapsed(ms)
        if (!reduced && !meter.current?.closest('[data-ui-motion="reduce"]'))
          setLevel(0.62 + 0.3 * Math.sin(ms / 190))
      },
      reduced ? 1000 : 140
    )
    return () => window.clearInterval(timer)
  }, [recording, reduced])
  return (
    <VoiceVisualizer
      aria-hidden
      ref={meter}
      status={recording ? "recording" : "idle"}
      statusLabel={
        phase === "converting"
          ? "변환 중"
          : !recording && review
            ? "질문 검토"
            : undefined
      }
      level={level}
      seconds={phase === "idle" ? null : Math.floor(elapsed / 1000)}
      className="justify-center border-none bg-transparent p-0 shadow-none"
    />
  )
}

function Dictation({
  onTranscript,
  onRecording,
  disabled,
}: {
  onTranscript: (text: string) => void
  onRecording: (value: boolean) => void
  disabled: boolean
}) {
  const [device, setDevice] = useState(devices[0].id)
  const [phase, setPhase] = useState<Capture>("idle")
  const recording = phase !== "idle"
  // This preview never requests permission or opens an audio stream.
  const demo: SpeechAdapter = {
    start(signal) {
      setPhase("recording")
      onRecording(true)

      return {
        finish: () =>
          new Promise<string>((resolve) => {
            setPhase("converting")
            const timer = window.setTimeout(() => {
              signal.removeEventListener("abort", stop)
              resolve("이번 주 회의에서 정한 할 일을 정리해 줘.")
            }, 460)
            function stop() {
              window.clearTimeout(timer)
              resolve("")
            }
            signal.addEventListener("abort", stop, { once: true })
          }),
        cancel: () => {
          setPhase("idle")
          onRecording(false)
        },
      }
    },
  }
  function review(text: string) {
    setPhase("idle")
    onRecording(false)
    onTranscript(text)
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2">
      <div className="relative flex items-center">
        <SpeechInput
          adapter={demo}
          disabled={disabled}
          onTranscript={review}
          className="justify-center [&_button]:rounded-full [&_button[aria-label='녹음_시작']]:h-11 [&_button[aria-label='녹음_시작']]:w-40 [&_button[aria-label='녹음_시작']]:justify-start [&_button[aria-label='녹음_시작']]:ps-4 [&_button[aria-label='녹음_시작']]:text-[color:var(--ui-action-fg,var(--primary-foreground))] [&_button[aria-label='녹음_시작']]:[--ui-button-face:var(--ui-solid,var(--primary))] [&>span]:sr-only"
        />
        {!recording && (
          <span className="pointer-events-none absolute start-11 text-sm font-semibold text-(--ui-action-fg,var(--primary-foreground))">
            예시 음성 시작
          </span>
        )}
      </div>
      {recording && (
        <Meter
          key={recording ? "take" : "ready"}
          phase={phase}
          review={false}
        />
      )}
      <div
        inert={recording || disabled}
        className="max-w-full inert:opacity-60"
      >
        <MicSelector
          devices={devices}
          value={device}
          onValueChange={setDevice}
        />
      </div>
    </div>
  )
}
