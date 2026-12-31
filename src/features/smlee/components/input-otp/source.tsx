// Adapted from src/components/ui/input-otp.tsx
"use client"

import { useId, useState, type ComponentProps } from "react"

import { cn } from "@/lib/utils"

import type { InputOTPProps } from "./props"

import "./style.css"

export function CodeField({
  maxLength = 6,
  value,

  onChange,
  className,
  id,
  inputMode = "numeric",
  ref,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "defaultValue"> & {
  value: string

  onChange?: (value: string) => void
}) {
  const [caret, setCaret] = useState<number | null>(null)
  const displayed = value.slice(0, maxLength)
  const activeSlot = caret === null ? null : Math.min(caret, maxLength - 1)

  function syncCaret(input: HTMLInputElement) {
    setCaret(
      (input.selectionDirection === "backward"
        ? input.selectionStart
        : input.selectionEnd) ?? input.value.length
    )
  }

  return (
    <div
      data-slot="input-otp"
      className={cn(className)}
      style={{ gridTemplateColumns: "repeat(" + maxLength + ",minmax(0,1fr))" }}
    >
      <input
        {...props}
        ref={ref}
        id={id}
        value={value}
        inputMode={inputMode}
        autoComplete="one-time-code"
        maxLength={maxLength}
        onPaste={(e) => {
          props.onPaste?.(e)
          if (e.defaultPrevented || props.readOnly || inputMode !== "numeric")
            return
          const text = e.clipboardData.getData("text")
          const digits = text.replace(/[^0-9]/g, "")
          // Normalize a copied code before maxlength truncates spaces and dashes.
          if (!digits || text === digits) return
          e.preventDefault()
          const element = e.currentTarget
          const start = element.selectionStart ?? element.value.length
          const end = element.selectionEnd ?? start
          const next = (
            element.value.slice(0, start) +
            digits +
            element.value.slice(end)
          ).slice(0, maxLength)
          onChange?.(next)
          const position = Math.min(next.length, start + digits.length)
          setCaret(position)
          requestAnimationFrame(() => {
            if (document.activeElement === element && element.value === next)
              element.setSelectionRange(position, position)
          })
        }}
        onChange={(e) => {
          const raw = e.currentTarget.value
          const next = (
            inputMode === "numeric" ? raw.replace(/[^0-9]/g, "") : raw
          ).slice(0, maxLength)
          if (raw !== next) e.currentTarget.value = next
          syncCaret(e.currentTarget)
          onChange?.(next)
        }}
        onFocus={(e) => {
          syncCaret(e.currentTarget)
          props.onFocus?.(e)
        }}
        onBlur={(e) => {
          setCaret(null)
          props.onBlur?.(e)
        }}
        onSelect={(e) => {
          syncCaret(e.currentTarget)
          props.onSelect?.(e)
        }}
        onClick={(e) => {
          props.onClick?.(e)
          const input = e.currentTarget
          if (
            e.defaultPrevented ||
            e.detail !== 1 ||
            e.shiftKey ||
            input.selectionStart !== input.selectionEnd
          ) {
            return
          }
          const slots = input.parentElement?.querySelectorAll(
            '[data-slot="input-otp-slot"]'
          )
          const index = Array.from(slots ?? []).findIndex((slot) => {
            const rect = slot.getBoundingClientRect()
            return e.clientX >= rect.left && e.clientX <= rect.right
          })
          if (index < 0) return
          const position = Math.min(index, input.value.length)
          if (input.selectionStart !== null) {
            input.setSelectionRange(position, position)
          }
          syncCaret(input)
        }}
      />

      {Array.from({ length: maxLength }, (_, index) => (
        <span
          key={index}
          data-slot="input-otp-slot"
          aria-hidden
          data-current={index === activeSlot}
          data-active={index === activeSlot || undefined}
        >
          {displayed[index] ?? ""}
        </span>
      ))}
    </div>
  )
}

export function InputOTP({
  value,
  length,
  onChange,
  onComplete,
  error,
  disabled,
}: InputOTPProps) {
  const id = useId()
  return (
    <div className="smlee-input-otp">
      <label htmlFor={id}>인증번호 {length}자리</label>
      <CodeField
        id={id}
        className="smlee-input-otp-cells"
        maxLength={length}
        value={value}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={error ? id + "-error" : undefined}
        onChange={(next) => {
          onChange(next)
          if (next.length === length && next !== value) onComplete(next)
        }}
      />
      {error && (
        <p id={id + "-error"} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
