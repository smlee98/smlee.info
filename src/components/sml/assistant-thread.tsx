"use client"

import { useRef, useState } from "react"
import { ChevronDown, RotateCcw } from "lucide-react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { ApprovalCard, WorkDisclosure } from "@/components/ui/agent-progress"
import {
  ChatAttachment,
  ChatConversation,
  ChatMessage,
  ChatMessageActions,
  ChatTool,
} from "@/components/ui/chat-content"
import { Markdown } from "@/components/ui/chat-format"
import {
  ModelSelector,
  PromptInput,
  PromptSuggestion,
} from "@/components/ui/chat-input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"
import {
  useAssistantStream,
  type AssistantAdapter,
} from "@/components/ui/use-assistant-stream"
import { SpeechInput, type SpeechAdapter } from "@/components/ui/voice-input"
import { Button } from "@/components/sml/button"

function delay(ms: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    signal.throwIfAborted()
    const cancel = () => {
      clearTimeout(timer)
      reject(signal.reason)
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", cancel)
      resolve()
    }, ms)
    signal.addEventListener("abort", cancel, { once: true })
  })
}

const models = [
  { id: "fast", name: "Fast", description: "핵심만 간결하게" },
  { id: "max", name: "Max", description: "배경과 다음 할 일까지" },
]
const suggestions = [
  "회의 결과를 세 단계로 정리해 줘",
  "이번 주 배포 공지를 써 줘",
]

function createLocalAssistant(legacy: boolean) {
  let offline = false
  const adapter: AssistantAdapter = {
    async *stream(request, signal) {
      const release = request.prompt.includes("배포")
      const detailed = request.model === "max"
      const name = release ? "변경 내역 확인" : "회의 메모 확인"
      yield { kind: "public-status", text: "자료를 확인하고 있어요." }
      yield {
        kind: "tool",
        id: "outline",
        name,
        status: "running",
      }
      const simulateError = offline
      offline = false
      await delay(540, signal)
      if (simulateError) {
        throw new Error("Simulated connection failure")
      }
      yield {
        kind: "tool",
        id: "outline",
        name,
        status: "complete",
        summary: request.attachments.length
          ? "예제 자료만 사용했어요. 첨부한 파일은 이름과 형식만 확인했어요."
          : "이 화면에 준비된 예제 자료를 사용했어요.",
      }
      yield { kind: "public-status", text: "초안을 작성하고 있어요." }
      const draft = legacy
        ? [
            "좋아요. 먼저 결론을 한 줄로 쓰고, 다음 할 일을 담당자와 기한으로 나눠 보세요. 예를 들어 ‘금요일까지 첫 화면을 고쳐요’처럼요.",
          ]
        : release
          ? [
              "### 이번 주 달라진 점",
              "배송지를 다시 입력할 필요가 없어요. 이제 주문할 때 최근 배송지를 바로 선택할 수 있어요.",
              "주소를 바꾸고 싶다면 주문서에서 **배송지 변경**을 눌러 주세요.",
            ]
          : [
              "### 회의에서 정한 세 가지",
              "1. **결정** · 주문서에 최근 배송지를 먼저 보여줘요.\n2. **담당** · 디자인팀이 수요일까지 시안을 공유해요.\n3. **다음 회의** · 금요일에 테스트 결과를 함께 봐요.",
            ]
      if (detailed)
        draft.push(
          "다음에는 주소 입력에 걸리는 시간과 잘못 선택한 횟수를 비교해 보세요."
        )
      for (const chunk of draft.join("\n\n").match(/\S+\s*/g) ?? []) {
        await delay(54, signal)
        yield { kind: "delta", text: chunk }
      }
      if (legacy) return
      yield {
        kind: "approval",
        id: "save-draft",
        title: "시연용 초안을 남길까요?",
        options: [
          { id: "outline", label: "첫 문장만 남기기" },
          { id: "all", label: "전체 초안 남기기" },
        ],
      }
    },
    async decide(_id, _choice, signal) {
      await delay(320, signal)
    },
  }
  return {
    adapter,
    failOnce: () => {
      offline = true
    },
  }
}

const localVoice: SpeechAdapter = {
  async start(signal) {
    await delay(250, signal)
    return {
      async finish() {
        await delay(280, signal)
        return "회의의 핵심과 다음 할 일을 정리해 줘."
      },
      cancel() {},
    }
  },
}
type Message = {
  id: number
  speaker: "user" | "assistant"
  text: string
  attachment?: string
  saved?: string
}
const fileLimit = 5 * 1024 * 1024
function SavedDraft({ text }: { text: string }) {
  return (
    <WorkDisclosure label="이 대화에 남긴 초안" status="complete">
      <Markdown>{text}</Markdown>
    </WorkDisclosure>
  )
}

export function Thread({ legacy = false }: { legacy?: boolean } = {}) {
  const [session, setSession] = useState(0)
  return (
    <Conversation
      key={session}
      legacy={legacy}
      onReset={() => setSession((value) => value + 1)}
    />
  )
}
function Conversation({
  onReset,
  legacy,
}: {
  onReset: () => void
  legacy: boolean
}) {
  const [pages, setPages] = useState(0)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<string>()
  const [source, setSource] = useState(false)
  const toastOptions = useToastOptions()
  const [text, setText] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState("")
  const [assistant] = useState(() => createLocalAssistant(legacy))
  const [model, setModel] = useState(models[0].id)
  const [menu, setMenu] = useState(false)
  const [decision, setDecision] = useState<string | null>()
  const composer = useRef<HTMLDivElement>(null)
  const [history, setHistory] = useState<Message[]>(
    legacy
      ? [
          { id: 0, speaker: "user", text: "팀 회의록을 짧게 정리하고 싶어요." },
          {
            id: 1,
            speaker: "assistant",
            text: "결론과 다음 할 일을 나눠서 정리해 볼까요?",
          },
        ]
      : []
  )
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null)
  const ids = useRef(legacy ? 1 : 0)
  const input = useRef<HTMLInputElement>(null)
  const { reply, run, retry, stop, decide } = useAssistantStream(
    assistant.adapter
  )
  const busy = reply.phase === "streaming"
  const output = reply.phase !== "idle"
  const status = busy
    ? reply.status || "응답이 이어지고 있어요."
    : reply.phase === "complete"
      ? "응답을 마쳤어요."
      : reply.phase === "stopped"
        ? "응답을 중지했어요."
        : reply.phase === "error"
          ? "답변을 받지 못했어요. 다시 시도할 수 있어요."
          : ""
  const speak = (transcript: string) =>
    setText((value) => [value.trim(), transcript].filter(Boolean).join(" "))
  const saved =
    decision === "all"
      ? (draft ?? reply.text)
      : decision === "outline"
        ? (draft ?? reply.text)
            .split("\n")
            .find((line) => line && !line.startsWith("#"))
        : undefined
  const send = (prompt: string) => {
    if (busy) return
    const previous = reply.text
      ? [
          ...history,
          {
            id: ++ids.current,
            speaker: "assistant" as const,
            text: draft ?? reply.text,
            saved,
          },
        ]
      : history
    setHistory([
      ...previous,
      {
        id: ++ids.current,
        speaker: "user",
        text: prompt,
        attachment: file?.name,
      },
    ])
    setDecision(undefined)
    setDraft(undefined)
    setEditing(false)
    setSource(false)
    const attachments = file
      ? [{ name: file.name, size: file.size, type: file.type }]
      : []
    setText("")
    setFile(null)
    setFileError("")
    setFeedback(null)
    void run({
      prompt,
      model,
      attachments,
      previousMessages: previous.map(({ speaker, text }) => ({
        speaker,
        text,
      })),
    })
  }

  const retryReply = () => {
    setDecision(undefined)
    setDraft(undefined)
    setEditing(false)
    setSource(false)
    setFeedback(null)
    void retry()
  }
  const approval = reply.approval
  const turn = history.at(-1)?.id
  return (
    <section
      aria-label="로컬 AI 대화"
      className="grid w-full max-w-2xl min-w-0 gap-4"
    >
      {!output && !legacy ? (
        <h3 className="px-1 text-xl font-semibold tracking-tight sm:text-2xl">
          무엇을 같이 정리할까요?
        </h3>
      ) : (
        <ChatConversation
          label="AI 작업 공간 대화"
          onLoadEarlier={
            legacy && pages < 2
              ? () => {
                  setPages(pages + 1)
                  setHistory((old) => [
                    {
                      id: -((pages + 1) * 2),
                      speaker: "user",
                      text: "지난 대화 · 초안을 먼저 쓰고 싶어요.",
                    },
                    {
                      id: -((pages + 1) * 2 + 1),
                      speaker: "assistant",
                      text: "목표와 독자를 먼저 한 줄씩 적어 보세요.",
                    },
                    ...old,
                  ])
                }
              : undefined
          }
          turnId={turn}
          viewportClassName="max-h-[clamp(15rem,50svh,30rem)]"
        >
          {history.map((message) => (
            <ChatMessage key={message.id} speaker={message.speaker}>
              {message.attachment && (
                <ChatAttachment name={message.attachment} />
              )}
              {message.speaker === "assistant" ? (
                <Markdown>{message.text}</Markdown>
              ) : (
                message.text
              )}
              {message.saved && <SavedDraft text={message.saved} />}
            </ChatMessage>
          ))}
          {output && (
            <ChatMessage speaker="assistant" key={turn} streaming={busy}>
              {reply.tools.map((tool) => (
                <ChatTool key={tool.id} name={tool.name} status={tool.status}>
                  {tool.summary ??
                    (tool.status === "error"
                      ? "연결이 끊겼어요."
                      : tool.status === "stopped"
                        ? "자료 확인을 멈췄어요."
                        : "예제 자료를 확인하고 있어요.")}
                </ChatTool>
              ))}
              {reply.text && !editing && (
                <Markdown>{draft ?? reply.text}</Markdown>
              )}
              {reply.phase === "complete" && !legacy && (
                <div className="grid gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="ghost"
                      aria-expanded={source}
                      onClick={() => setSource(!source)}
                    >
                      {source ? "근거 닫기" : "근거 보기"}
                    </Button>
                    <Button
                      variant="secondary"
                      aria-expanded={editing}
                      onClick={() => setEditing(!editing)}
                    >
                      {editing ? "편집 마치기" : "초안 편집"}
                    </Button>
                  </div>
                  {source && (
                    <p className="border-s-2 ps-3 text-sm text-muted-foreground">
                      {history.at(-1)?.text.includes("배포")
                        ? "배포 공지 · 주문서의 최근 배송지를 다시 사용할 수 있어요."
                        : "회의 메모 · 디자인팀이 수요일까지 시안을 공유하고 금요일에 함께 확인해요."}
                    </p>
                  )}
                  {editing && (
                    <Textarea
                      aria-label="초안 편집"
                      value={draft ?? reply.text}
                      onChange={(event) => setDraft(event.target.value)}
                      rows={4}
                    />
                  )}
                </div>
              )}
              {reply.phase === "complete" && (
                <ChatMessageActions
                  text={draft ?? reply.text}
                  onCopySuccess={() =>
                    toast.success("응답을 복사했어요.", toastOptions())
                  }
                  onRetry={retryReply}
                  feedback={feedback}
                  onFeedback={setFeedback}
                />
              )}
              {approval &&
                reply.phase === "complete" &&
                (decision === undefined ? (
                  <div className="grid gap-2">
                    <p className="text-sm">
                      저장 범위는 이 대화예요. 외부에는 공유하지 않아요.
                    </p>
                    <ApprovalCard
                      disabled={editing || !(draft ?? reply.text).trim()}
                      title={approval.title}
                      options={approval.options}
                      onDecision={async (value) => {
                        await decide(approval.id, value)
                        setDecision(value)
                        composer.current
                          ?.querySelector("textarea")
                          ?.focus({ preventScroll: true })
                      }}
                    />
                  </div>
                ) : (
                  <div role="status" className="text-xs text-muted-foreground">
                    {saved ? (
                      <SavedDraft text={saved} />
                    ) : (
                      "초안을 남기지 않았어요."
                    )}
                  </div>
                ))}
              {(reply.phase === "error" || reply.phase === "stopped") && (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] text-muted-foreground">
                    {legacy && reply.phase === "stopped" ? "중지됨" : status}
                  </span>
                  <Button size="sm" variant="secondary" onClick={retryReply}>
                    <RotateCcw className="size-3.5" />
                    다시 시도
                  </Button>
                </div>
              )}
            </ChatMessage>
          )}
        </ChatConversation>
      )}
      <div ref={composer} className="min-w-0">
        <input
          ref={input}
          type="file"
          hidden
          onChange={(e) => {
            const next = e.currentTarget.files?.[0]
            if (next?.size && next.size > fileLimit) {
              setFile(null)
              setFileError("5MB 이하 파일만 첨부할 수 있어요.")
            } else if (next) {
              setFile(next)
              setFileError("")
            }
            e.currentTarget.value = ""
          }}
        />
        <PromptInput
          value={text}
          onValueChange={setText}
          onSend={send}
          streaming={busy}
          onStop={stop}
          onAttach={() => input.current?.click()}
          leadingTools={
            <ModelSelector
              models={models}
              value={model}
              onValueChange={setModel}
            />
          }
          tools={
            <SpeechInput
              className="text-muted-foreground [&_button[data-variant=tertiary]]:[--ui-button-face:transparent]"
              adapter={localVoice}
              disabled={busy}
              onTranscript={speak}
            />
          }
        >
          {file && (
            <ChatAttachment
              name={file.name}
              description={
                Math.max(1, Math.ceil(file.size / 1024)).toLocaleString(
                  "ko-KR"
                ) + " KB · 로컬 파일"
              }
              onRemove={() => {
                setFile(null)
                setFileError("")
              }}
            />
          )}
        </PromptInput>

        {fileError && (
          <p className="px-2 pt-1.5 text-xs text-destructive" role="status">
            {fileError}
          </p>
        )}
      </div>
      {!output && !legacy && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((prompt) => (
            <PromptSuggestion
              key={prompt}
              onClick={() => {
                setText(prompt)
                composer.current?.querySelector("textarea")?.focus()
              }}
            >
              {prompt}
            </PromptSuggestion>
          ))}
        </div>
      )}
      <div className="-mt-2 flex flex-wrap items-center justify-between gap-1">
        <p role="status" aria-atomic="true" className="sr-only">
          {status}
        </p>
        <Popover open={menu} onOpenChange={setMenu}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              {reply.phase === "complete"
                ? "이 답변은 로컬 시연용이에요."
                : "로컬 예제 안내"}{" "}
              <ChevronDown />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="max-w-[85vw] text-[13px] leading-5"
          >
            <p>
              준비된 회의 메모와 배포 공지로 답변을 보여드려요. 파일과 음성은
              외부로 보내지 않아요.
            </p>
            <Button
              className="mt-3"
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={() => {
                setMenu(false)
                assistant.failOnce()
                send(text.trim() || suggestions[0])
              }}
            >
              연결 오류 시연
            </Button>
          </PopoverContent>
        </Popover>
        {output && (
          <Button
            variant="ghost"
            size="xs"
            className="shrink-0 text-muted-foreground"
            onClick={onReset}
          >
            새 대화
          </Button>
        )}
      </div>
    </section>
  )
}
