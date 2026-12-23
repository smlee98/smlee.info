"use client"

import { useRef, useState } from "react"
import { Sparkles } from "lucide-react"

import { ApprovalCard } from "@/components/ui/agent-progress"
import {
  ChatAttachment,
  ChatConversation,
  ChatMessage,
  ChatMessageActions,
  ChatTool,
} from "@/components/ui/chat-content"
import { Loader, Markdown } from "@/components/ui/chat-format"
import { PromptInput, PromptSuggestion } from "@/components/ui/chat-input"
import {
  useAssistantStream,
  type AssistantAdapter,
} from "@/components/ui/use-assistant-stream"
import { SpeechInput, type SpeechAdapter } from "@/components/ui/voice-input"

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
const localAssistant: AssistantAdapter = {
  async *stream(request, signal) {
    yield { kind: "public-status", text: "요청을 정리하고 있어요." }
    yield {
      kind: "tool",
      id: "outline",
      name: "샘플 자료 확인",
      status: "running",
    }
    await delay(380, signal)
    yield {
      kind: "tool",
      id: "outline",
      name: "샘플 자료 확인",
      status: "complete",
      summary: request.attachments.length
        ? "첨부 이름과 형식만 확인했어요. 파일 내용은 읽거나 전송하지 않았어요."
        : "현재 대화만 사용했어요.",
    }
    const draft = [
      "### 회의 내용을 이렇게 정리해요.\n\n",
      "1. **결론**을 한 줄로 적어요.\n",
      "2. 담당자와 기한을 붙여요.\n",
      "3. 다음에 확인할 질문을 남겨요.\n\n",
      "이 답변은 로컬 시연용이에요.",
    ]
    for (const part of draft) {
      await delay(300, signal)
      yield { kind: "delta", text: part }
    }
    yield {
      kind: "approval",
      id: "save-draft",
      title: "시연용 초안을 남길까요?",
      options: [
        {
          id: "outline",
          label: "결론만 남기기",
          description: "화면에 선택 결과만 표시해요.",
        },
        {
          id: "all",
          label: "전체 초안 남기기",
          description: "계정이나 외부 서비스에는 저장하지 않아요.",
        },
      ],
    }
  },
  async decide(_id, _choice, signal) {
    await delay(320, signal)
  },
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
type Message = { id: number; speaker: "user" | "assistant"; text: string }
const fileLimit = 5 * 1024 * 1024
export default function Example() {
  const [text, setText] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState("")
  const [submittedFile, setSubmittedFile] = useState("")
  const [history, setHistory] = useState<Message[]>([])
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null)
  const ids = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const { reply, run, retry, stop, decide } = useAssistantStream(localAssistant)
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
  const send = (prompt: string) => {
    if (busy) return
    const previous = reply.text
      ? [
          ...history,
          {
            id: ++ids.current,
            speaker: "assistant" as const,
            text: reply.text,
          },
        ]
      : history
    setHistory([
      ...previous,
      { id: ++ids.current, speaker: "user", text: prompt },
    ])
    setSubmittedFile(file?.name ?? "")
    const attachments = file
      ? [{ name: file.name, size: file.size, type: file.type }]
      : []
    setText("")
    setFile(null)
    setFileError("")
    setFeedback(null)
    void run({
      prompt,
      attachments,
      previousMessages: previous.map(({ speaker, text }) => ({
        speaker,
        text,
      })),
    })
  }
  return (
    <section
      aria-label="로컬 AI 대화"
      className="grid w-full max-w-2xl min-w-0 gap-3"
    >
      <header className="flex items-center gap-2 px-1">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[var(--ui-action,var(--primary))]/10 text-[var(--ui-action,var(--primary))]">
          <Sparkles className="size-4" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold">AI 작업 공간</h3>
          <p className="text-xs text-muted-foreground">
            파일·음성·승인은 이 화면에서만 시연해요.
          </p>
        </div>
      </header>
      <ChatConversation label="AI 작업 공간 대화">
        {!history.length && (
          <ChatMessage speaker="assistant">
            결론부터 간단히 정리해 볼까요?
          </ChatMessage>
        )}
        {history.map((message, index) => (
          <ChatMessage key={message.id} speaker={message.speaker}>
            {message.speaker === "assistant" ? (
              <Markdown>{message.text}</Markdown>
            ) : (
              message.text
            )}
            {index === history.length - 1 && submittedFile && (
              <ChatAttachment
                name={submittedFile}
                description="이름과 형식만 사용했어요."
              />
            )}
          </ChatMessage>
        ))}
        {output && (
          <ChatMessage
            speaker="assistant"
            streaming={busy}
            failed={reply.phase === "error"}
          >
            {reply.tools.map((tool) => (
              <ChatTool key={tool.id} name={tool.name} status={tool.status}>
                <p className="text-xs text-muted-foreground">
                  {tool.summary ?? "공개 상태를 받아오는 중이에요."}
                </p>
              </ChatTool>
            ))}
            {reply.text ? (
              <Markdown>{reply.text}</Markdown>
            ) : busy ? (
              <Loader variant="dots" decorative />
            ) : null}
            {reply.approval && reply.phase === "complete" && (
              <ApprovalCard
                key={reply.approval.id}
                title={reply.approval.title}
                options={reply.approval.options}
                onDecision={(value) => decide(reply.approval!.id, value)}
              />
            )}
            {!busy && (
              <ChatMessageActions
                text={reply.text}
                onRetry={() => {
                  setFeedback(null)
                  void retry()
                }}
                feedback={feedback}
                onFeedback={setFeedback}
              />
            )}
          </ChatMessage>
        )}
      </ChatConversation>
      {!output && (
        <PromptSuggestion
          className="justify-self-start"
          onClick={() => setText("회의 결과를 세 단계로 정리해 줘.")}
        >
          회의 결과를 세 단계로 정리해 줘
        </PromptSuggestion>
      )}
      <input
        ref={input}
        type="file"
        hidden
        onChange={(e) => {
          const next = e.currentTarget.files?.[0]
          if (next?.size && next.size > fileLimit) {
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
        tools={
          <SpeechInput
            adapter={localVoice}
            disabled={busy}
            onTranscript={speak}
          />
        }
      >
        {file && (
          <ChatAttachment
            name={file.name}
            description="로컬 첨부 · 파일 내용은 읽지 않아요."
            onRemove={() => {
              setFile(null)
              setFileError("")
            }}
          />
        )}
      </PromptInput>
      <div className="min-h-4 px-1 text-xs text-muted-foreground">
        <p className="text-destructive" role="status">
          {fileError}
        </p>
        <p role="status" aria-atomic="true">
          {status}
        </p>
      </div>
    </section>
  )
}
