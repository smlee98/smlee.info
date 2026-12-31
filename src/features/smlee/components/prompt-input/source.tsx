// Adapted from src/components/ui/chat-input.tsx
"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

import { ActionButton as Action } from "@/features/smlee/components/button"
import { TextInput } from "@/features/smlee/components/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import type { PromptInputProps } from "./props"

import "./style.css"

function Composer({
  value,
  onValueChange,
  onSend,

  inputRef,
  sendDisabled,
  streaming,
  disabled,
  leadingTools,
  tools,
  children,
  label = "무엇이든 물어보세요",
  className,
}: {
  value: string
  onValueChange: (value: string) => void
  onSend: (value: string) => void | Promise<void>
  onStop?: () => void
  onAttach?: () => void
  inputRef?: React.Ref<HTMLTextAreaElement>
  sendDisabled?: boolean
  streaming?: boolean
  disabled?: boolean
  leadingTools?: ReactNode
  tools?: ReactNode
  children?: ReactNode
  label?: string
  className?: string
}) {
  const ref = useRef<HTMLFormElement>(null)
  const compose = useRef(false)

  useLayoutEffect(() => {
    if (disabled) compose.current = false
  }, [disabled])

  const blocked = disabled || sendDisabled || streaming || !value.trim()
  return (
    <form
      ref={ref}
      data-slot="prompt-input"
      aria-label="메시지 작성"
      className={className}
      onSubmit={async (e) => {
        e.preventDefault()
        if (blocked || compose.current) return
        await onSend(value.trim())
      }}
    >
      {children}
      <textarea
        ref={inputRef}
        className="smlee-input"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        aria-label={label}
        placeholder="어떤 점이 궁금한가요?"
        disabled={disabled}
        rows={2}
        onBlur={() => {
          compose.current = false
        }}
        onCompositionStart={() => {
          compose.current = true
        }}
        onCompositionEnd={() => {
          compose.current = false
        }}
        onKeyDown={(e) => {
          if (
            e.key !== "Enter" ||
            e.shiftKey ||
            e.altKey ||
            e.ctrlKey ||
            e.metaKey ||
            e.nativeEvent.isComposing ||
            e.keyCode === 229 ||
            compose.current
          )
            return
          e.preventDefault()
          if (!e.repeat && !blocked) ref.current?.requestSubmit()
        }}
      />
      {leadingTools}
      {tools}
    </form>
  )
}
export { Composer }

export function PromptInput({
  text,
  onChange,
  files,
  model,
  onModel,
  onFileAction,
  onSend,
  onStop,
  busy,
  suggestions,
  failedFiles,
  onSuggestion,
}: PromptInputProps) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <Composer
      className="smlee-prompt-input"
      value={text}
      onValueChange={onChange}
      onSend={onSend}
      label="질문"
      streaming={busy}
      sendDisabled={!!failedFiles?.length}
      tools={
        <>
          {files.map((f) => (
            <div key={f.name} className="smlee-row">
              <span>{f.name}</span>
              {failedFiles?.includes(f) && (
                <Action
                  type="button"
                  variant="secondary"
                  onClick={() => onFileAction(f, "retry")}
                >
                  다시 보내기
                </Action>
              )}
              <Action
                type="button"
                variant="secondary"
                onClick={() => onFileAction(f, "remove")}
              >
                제거
              </Action>
            </div>
          ))}
          <div className="smlee-row">
            <TextInput
              variant="plain"
              type="file"
              multiple
              ref={input}
              hidden
              onChange={(e) => {
                for (const f of Array.from(e.target.files ?? []))
                  onFileAction(f, "add")
                e.target.value = ""
              }}
            />
            <Action
              type="button"
              variant="secondary"
              onClick={() => input.current?.click()}
            >
              첨부
            </Action>
            <NativeSelect
              plain
              aria-label="모델 선택"
              className="smlee-input"
              value={model}
              onChange={(e) => onModel(e.target.value)}
            >
              {[...new Set([model, "빠른 답변", "상세 답변"])].map((x) => (
                <NativeSelectOption key={x}>{x}</NativeSelectOption>
              ))}
            </NativeSelect>
            <Action
              variant="default"
              type={busy ? "button" : "submit"}
              onClick={busy ? onStop : undefined}
              disabled={!busy && (!text.trim() || !!failedFiles?.length)}
            >
              {busy ? "중지" : "보내기"}
            </Action>
          </div>
        </>
      }
    >
      {" "}
      {suggestions?.map((s) => (
        <Action
          key={s}
          type="button"
          variant="secondary"
          onClick={() => {
            onChange(s)
            onSuggestion?.(s)
          }}
        >
          {s}
        </Action>
      ))}{" "}
    </Composer>
  )
}
