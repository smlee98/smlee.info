"use client"

import * as React from "react"
import { ArrowUp, FileText, Paperclip, Square, X } from "lucide-react"

import { Button } from "./button"
import styles from "./prompt-input.module.css"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select"
import { Textarea } from "./textarea"

type PromptMessage = {
  text: string
  files: File[]
  mode: "간단히" | "자세히"
}

type PromptInputProps = {
  initialText?: string
  suggestion?: string
  initialAnswer?: string
  followUps?: readonly string[]
  chooseMode?: boolean
  onSend: (message: PromptMessage, signal: AbortSignal) => Promise<string>
}

function InputGroupAddon({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-slot="input-group-addon"
      data-align="block-end"
      className={styles.toolbar}
    >
      {children}
    </div>
  )
}

function InputGroupTextarea({
  value,
  ...props
}: React.ComponentProps<"textarea">) {
  const ref = React.useRef<HTMLTextAreaElement>(null)
  React.useLayoutEffect(() => {
    const textarea = ref.current
    if (!textarea || CSS.supports("field-sizing", "content")) return
    function resize() {
      if (!textarea) return
      textarea.style.height = "auto"
      textarea.style.height = textarea.scrollHeight + "px"
    }
    resize()
    let width = textarea.offsetWidth
    const observer = new ResizeObserver(() => {
      if (textarea.offsetWidth !== width) {
        width = textarea.offsetWidth
        resize()
      }
    })
    observer.observe(textarea, { box: "border-box" })
    return () => observer.disconnect()
  }, [value])
  return (
    <Textarea
      ref={ref}
      data-slot="input-group-control"
      className={styles.input}
      rows={1}
      value={value}
      {...props}
    />
  )
}

export function PromptInput({
  initialText = "",
  suggestion,
  initialAnswer,
  followUps,
  chooseMode,
  onSend,
}: PromptInputProps) {
  const [text, setText] = React.useState(initialText)
  const [files, setFiles] = React.useState<File[]>([])
  const [mode, setMode] = React.useState<PromptMessage["mode"]>("간단히")
  const [busy, setBusy] = React.useState(false)
  const [result, setResult] = React.useState<
    | { kind: "answer"; message: string; question?: string }
    | { kind: "stopped" | "error"; message: string }
    | undefined
  >(initialAnswer ? { kind: "answer", message: initialAnswer } : undefined)
  const picker = React.useRef<HTMLInputElement>(null)
  const sendButton = React.useRef<HTMLButtonElement>(null)
  const form = React.useRef<HTMLFormElement>(null)
  const active = React.useRef<AbortController | null>(null)
  const composing = React.useRef(false)
  const id = React.useId()
  React.useEffect(() => () => active.current?.abort(), [])
  const canSend = !!text.trim() || files.length > 0
  const answer =
    result?.kind === "answer" && followUps?.length ? result : undefined
  const questions = followUps?.filter(
    (question) => question !== answer?.question
  )
  function focusInput() {
    form.current?.querySelector("textarea")?.focus()
  }
  function draft(question: string) {
    if (busy || text || files.length) return
    setText(question)
    focusInput()
  }
  function stop() {
    active.current?.abort()
    active.current = null
    setBusy(false)
    setResult({ kind: "stopped", message: "응답을 중지했어요." })
    focusInput()
  }
  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSend || active.current || composing.current) return
    const request = new AbortController()
    active.current = request
    setResult(undefined)
    setBusy(true)
    try {
      const answer = await onSend(
        { text: text.trim(), files, mode },
        request.signal
      )
      if (request.signal.aborted) return
      if (document.activeElement === sendButton.current) focusInput()
      setText("")
      setFiles([])
      setResult({ kind: "answer", message: answer, question: text.trim() })
    } catch {
      if (request.signal.aborted) return
      setResult({
        kind: "error",
        message: "응답을 받지 못했어요. 메시지를 다시 보내 주세요.",
      })
    } finally {
      if (!request.signal.aborted) {
        active.current = null
        setBusy(false)
      }
    }
  }
  function addFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.target.files ?? [])
    event.target.value = ""
    setFiles((previous) => [
      ...new Map(
        [...previous, ...incoming].map((file) => [file.name, file])
      ).values(),
    ])
  }
  return (
    <form
      ref={form}
      data-slot="prompt-input"
      className={styles.composer}
      onSubmit={send}
      aria-label="메시지 작성"
    >
      {answer && (
        <div className={styles.answer} role="status">
          {answer.message}
        </div>
      )}
      {answer && !!questions?.length && !text && !files.length && (
        <div className={styles.suggestions} role="group" aria-label="후속 질문">
          {questions.map((question) => (
            <Button
              key={question}
              type="button"
              variant="weak"
              color="dark"
              size="sm"
              onClick={() => draft(question)}
            >
              {question}
            </Button>
          ))}
        </div>
      )}
      <div
        data-slot="input-group"
        role="group"
        aria-label="내용과 첨부"
        className={styles.group}
      >
        {files.length > 0 && (
          <ul className={styles.files} aria-label="첨부 파일">
            {files.map((file) => (
              <li key={file.name}>
                <FileText size={16} aria-hidden />
                <span title={file.name}>{file.name}</span>
                <Button
                  type="button"
                  size="icon-sm"
                  aria-label={file.name + " 첨부 해제"}
                  disabled={busy}
                  onClick={() => {
                    setFiles((previous) =>
                      previous.filter((item) => item !== file)
                    )
                    focusInput()
                  }}
                >
                  <X aria-hidden />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <InputGroupTextarea
          aria-label="메시지"
          aria-describedby={id}
          value={text}
          placeholder={busy ? undefined : "메시지를 입력해 주세요."}
          readOnly={busy}
          onChange={(event) => setText(event.target.value)}
          onCompositionStart={() => {
            composing.current = true
          }}
          onCompositionEnd={() => {
            composing.current = false
          }}
          onKeyDown={(event) => {
            if (
              event.key !== "Enter" ||
              event.shiftKey ||
              event.nativeEvent.isComposing ||
              event.keyCode === 229 ||
              composing.current
            )
              return
            event.preventDefault()
            if (!event.repeat && !busy) form.current?.requestSubmit()
          }}
        />
        <InputGroupAddon>
          <input
            type="file"
            hidden
            ref={picker}
            multiple
            onChange={addFiles}
            disabled={busy}
          />
          <Button
            type="button"
            size="icon-sm"
            variant="weak"
            color="dark"
            aria-label="파일 첨부"
            disabled={busy}
            onClick={() => picker.current?.click()}
          >
            <Paperclip aria-hidden />
          </Button>
          {chooseMode && (
            <Select
              value={mode}
              onValueChange={(value) => setMode(value as PromptMessage["mode"])}
              disabled={busy}
            >
              <SelectTrigger aria-label="답변 방식" className={styles.mode}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="간단히">간단히</SelectItem>
                <SelectItem value="자세히">자세히</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Button
            ref={sendButton}
            className={styles.send}
            type="button"
            variant="fill"
            color={busy ? "dark" : "primary"}
            size="icon-sm"
            disabled={!busy && !canSend}
            aria-label={busy ? "응답 중지" : "메시지 전송"}
            onClick={busy ? stop : () => form.current?.requestSubmit()}
          >
            {busy ? (
              <Square aria-hidden fill="currentColor" strokeWidth={0} />
            ) : (
              <ArrowUp aria-hidden strokeWidth={2.5} />
            )}
          </Button>
        </InputGroupAddon>
      </div>
      {suggestion && !answer && !busy && !text && !files.length && (
        <Button
          type="button"
          color="dark"
          variant="weak"
          size="sm"
          onClick={() => draft(suggestion)}
        >
          {suggestion}
        </Button>
      )}
      <span id={id} className={styles.sr}>
        Enter로 전송하고 Shift와 Enter를 함께 눌러 줄을 바꿔요.
      </span>
      <div
        role="status"
        className={
          busy || result?.kind === "stopped" ? styles.sr : styles.result
        }
        data-error={result?.kind === "error"}
      >
        {busy ? "답변을 준비하고 있어요." : answer ? null : result?.message}
      </div>
    </form>
  )
}
