// Adapted from src/components/ui/input.tsx
"use client"

import * as React from "react"
import { useId, useRef, useState } from "react"
import { Copy } from "lucide-react"

import { cn } from "@/lib/utils"
import { ActionButton as ControlButton } from "@/features/smlee/components/button"
import { Textarea } from "@/features/smlee/primitives/textarea"

import type { InputProps } from "./props"

import "./style.css"

function InputControl({
  className,
  type,
  variant = "default",
  ...props
}: React.ComponentProps<"input"> & {
  variant?: "default" | "secondary" | "plain"
}) {
  return (
    <input
      type={type}
      data-slot="input"
      data-variant={variant}
      className={cn(
        variant !== "plain" && "smlee-input",
        variant === "secondary" && "smlee-input-muted",
        className
      )}
      {...props}
    />
  )
}

export { InputControl }

export function Input({
  label,
  value,
  onChange,
  multiline,
  prefix,
  maxLength,
  readOnly,
  copyable,
  error,
}: InputProps) {
  const id = useId(),
    entry = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null),
    [copyMessage, setCopyMessage] = useState("")
  const length = Array.from(value).length
  const message =
    error ||
    (maxLength !== undefined && length > maxLength
      ? "글자를 " + (length - maxLength) + "자 줄여 주세요."
      : "")
  const props = {
    id,
    value,
    readOnly,
    "aria-invalid": !!message,
    "aria-describedby": id + "-hint",
    onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
      setCopyMessage("")
      onChange(e.target.value)
    },
  }
  return (
    <div className="smlee-input-field">
      <label htmlFor={id}>{label}</label>
      <div className="smlee-input-wrap">
        {prefix && <span>{prefix}</span>}
        {multiline ? (
          <Textarea
            variant="plain"
            {...props}
            ref={(el) => {
              entry.current = el
            }}
            rows={3}
          />
        ) : (
          <InputControl
            variant="plain"
            {...props}
            ref={(el) => {
              entry.current = el
            }}
          />
        )}
        {copyable && (
          <ControlButton
            variant="plain"
            type="button"
            aria-label="전체 내용 복사"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText((prefix ?? "") + value)
                setCopyMessage("전체 내용을 복사했어요.")
              } catch {
                entry.current?.select()
                setCopyMessage("입력한 부분을 선택했어요. 직접 복사해 주세요.")
              }
            }}
          >
            <Copy size={21} />
          </ControlButton>
        )}
      </div>
      <div id={id + "-hint"} className="smlee-input-hint">
        {message && <span role="alert">{message}</span>}
        {maxLength !== undefined && (
          <small>
            {length} / {maxLength}자
          </small>
        )}
        <output>{copyMessage}</output>
      </div>
    </div>
  )
}
