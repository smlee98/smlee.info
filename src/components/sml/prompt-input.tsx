"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { useToastOptions } from "@/hooks/use-toast-options"
import { ChatAttachment } from "@/components/ui/chat-content"
import {
  ModelSelector,
  PromptInput,
  PromptSuggestion,
} from "@/components/ui/chat-input"
import { Button } from "@/components/sml/button"

const models = [
  {
    id: "fast",
    name: "Compass Fast",
    description: "일상적인 질문을 빠르게",
    group: "Compass",
  },
  {
    id: "max",
    name: "Compass Max",
    description: "복잡한 분석에 적합",
    group: "Compass",
  },
  {
    id: "local",
    name: "Offline",
    description: "지금은 사용할 수 없어요.",
    group: "기기",
    disabled: true,
  },
]
const options = [
  "제품 출시 체크리스트를 만들어 줘",
  "회의에서 결정한 내용을 정리해 줘",
  "고객 문의에 보낼 답장을 초안으로 써 줘",
  "오류 메시지를 쉬운 말로 설명해 줘",
]
export function Composer({
  initial = "prompt",
}: { initial?: "prompt" | "attachment" | "model" | "suggestion" } = {}) {
  const [model, setModel] = useState("fast")
  const [sample, setSample] = useState(initial === "attachment")
  const [failure, setFailure] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [preview, setPreview] = useState(false)
  const [upload, setUpload] = useState(false)
  const control = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState("")
  const toastOptions = useToastOptions()
  const [file, setFile] = useState<File | null>(null)
  const [phase, setPhase] = useState<"idle" | "pending" | "stopped">("idle")
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<number>(undefined)
  const submitted = useRef<{ text: string; file: File | null }>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <div className="grid w-full max-w-lg min-w-0 gap-2">
      <input
        type="file"
        ref={input}
        hidden
        onChange={(e) => {
          setFile(e.target.files?.[0] ?? null)
          e.target.value = ""
        }}
      />
      <p className="px-1 text-sm leading-5 font-medium break-keep">
        회의록을 첨부해 할 일을 물어보세요.
      </p>
      <div className="flex flex-wrap gap-1">
        {options.slice(0, initial === "suggestion" ? 4 : 1).map((item) => (
          <PromptSuggestion
            key={item}
            variant="ghost"
            className="min-h-11 text-left"
            onClick={() => {
              setText(item)
              control.current?.focus({ preventScroll: true })
            }}
          >
            {item}
          </PromptSuggestion>
        ))}
      </div>
      <PromptInput
        inputRef={control}
        leadingTools={
          <ModelSelector
            models={models}
            value={model}
            onValueChange={setModel}
          />
        }
        value={text}
        onValueChange={(value) => {
          if (phase === "stopped") setPhase("idle")
          setText(value)
        }}
        onAttach={() => input.current?.click()}
        streaming={phase === "pending"}
        onStop={() => {
          window.clearTimeout(timer.current)
          const last = submitted.current
          if (last && !text && !file) {
            setText(last.text)
            setFile(last.file)
          }
          submitted.current = null
          setPhase("stopped")
        }}
        onSend={() => {
          if (failure) {
            setFailure(false)
            throw new Error("시연 오류")
          }
          submitted.current = { text, file }
          setPhase("pending")
          setText("")
          setFile(null)
          timer.current = window.setTimeout(() => {
            submitted.current = null
            setPhase("idle")
            toast.success("예시 메시지를 받았어요.", toastOptions())
          }, 800)
        }}
      >
        {sample && (
          <ChatAttachment
            name="지난 분기 요약.md"
            description="1.2KB · 로컬 첨부"
            error={upload ? "업로드를 완료하지 못했어요." : undefined}
            onRemove={() => setSample(false)}
            onRetry={() => setUpload(false)}
          >
            <Button variant="ghost" onClick={() => setPreview(!preview)}>
              미리보기
            </Button>
            {preview && (
              <p className="text-[13px]">첫 주 베타 피드백을 반영했어요.</p>
            )}
          </ChatAttachment>
        )}
        {file && (
          <ChatAttachment
            name={file.name}
            description="로컬 첨부 · 전송하지 않아요."
            onRemove={() => setFile(null)}
          />
        )}
      </PromptInput>
      <div className="flex flex-wrap gap-1">
        {initial === "attachment" && (
          <Button
            variant="ghost"
            onClick={() => {
              if (sample) setUpload(true)
              else {
                setSample(true)
                setUpload(false)
              }
            }}
          >
            {sample ? "오류 상태 보기" : "샘플 복원"}
          </Button>
        )}
        <Button
          variant="ghost"
          aria-expanded={showSettings}
          onClick={() => setShowSettings(!showSettings)}
        >
          전송 설정
        </Button>
        {showSettings && (
          <Button
            variant="ghost"
            aria-pressed={failure}
            onClick={() => setFailure(!failure)}
          >
            {failure ? "다음 전송 실패" : "전송 오류 재현"}
          </Button>
        )}
      </div>
      <p
        role="status"
        className="min-h-4 px-1 text-xs wrap-anywhere text-muted-foreground"
      >
        {phase === "pending"
          ? "응답을 준비해요."
          : phase === "stopped"
            ? "응답 생성을 중지했어요."
            : "예시 입력 · 파일은 기기 밖으로 보내지 않아요."}
      </p>
    </div>
  )
}
