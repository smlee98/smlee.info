"use client"

import * as React from "react"

import styles from "./fields.module.css"
import { cn } from "./utils"

type InputOTPProps = Omit<
  React.ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "maxLength"
> & {
  maxLength?: 4 | 6
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}

function digits(text: string) {
  return text.replace(/[^0-9]/g, "")
}

function InputOTP({
  className,
  maxLength = 6,
  value,
  defaultValue = "",
  onChange,
  onSelect,
  onBlur,
  onFocus,
  onPaste,
  onClick,
  onKeyDown,
  disabled,
  readOnly,
  ...props
}: InputOTPProps) {
  const [draft, setDraft] = React.useState(defaultValue)
  const [selection, setSelection] = React.useState<[number, number] | null>(
    null
  )
  const displayed = digits(value ?? draft).slice(0, maxLength)

  function sync(input: HTMLInputElement) {
    setSelection([input.selectionStart ?? 0, input.selectionEnd ?? 0])
  }

  function update(input: HTMLInputElement, raw: string, caret: number) {
    const next = digits(raw).slice(0, maxLength)
    const position = Math.min(caret, next.length)
    if (input.value !== next) input.value = next
    input.setSelectionRange(position, position)
    sync(input)
    if (next === displayed) return
    if (value === undefined) setDraft(next)
    onChange?.(next)
  }

  return (
    <div className={styles.otp} data-slot="input-otp-group">
      <input
        type="text"
        data-slot="input-otp"
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        {...props}
        className={cn(styles.otpInput, className)}
        maxLength={maxLength}
        value={displayed}
        disabled={disabled}
        readOnly={readOnly}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          const input = event.currentTarget
          const start = input.selectionStart
          if (
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.ctrlKey ||
            event.metaKey ||
            event.altKey ||
            disabled ||
            readOnly ||
            !/^[0-9]$/.test(event.key) ||
            displayed.length !== maxLength ||
            start === null ||
            start !== input.selectionEnd ||
            start >= maxLength
          )
            return
          // Let native typing replace the highlighted digit at the length limit.
          input.setSelectionRange(start, start + 1)
        }}
        onChange={(event) => {
          const input = event.currentTarget
          const raw = input.value
          update(
            input,
            raw,
            digits(raw.slice(0, input.selectionStart ?? raw.length)).length
          )
        }}
        onPaste={(event) => {
          onPaste?.(event)
          if (event.defaultPrevented || disabled || readOnly) return
          event.preventDefault()
          const input = event.currentTarget
          const text = digits(event.clipboardData.getData("text"))
          if (!text) return
          const start = input.selectionStart ?? displayed.length
          const end = input.selectionEnd ?? start
          update(
            input,
            displayed.slice(0, start) + text + displayed.slice(end),
            start + text.length
          )
        }}
        onFocus={(event) => {
          sync(event.currentTarget)
          onFocus?.(event)
        }}
        onBlur={(event) => {
          setSelection(null)
          onBlur?.(event)
        }}
        onSelect={(event) => {
          sync(event.currentTarget)
          onSelect?.(event)
        }}
        onClick={(event) => {
          onClick?.(event)
          const input = event.currentTarget
          if (
            event.defaultPrevented ||
            event.detail !== 1 ||
            event.shiftKey ||
            input.selectionStart !== input.selectionEnd
          )
            return
          const slots = input.parentElement?.querySelectorAll(
            '[data-slot="input-otp-slot"]'
          )
          const index = Array.from(slots ?? []).findIndex((slot) => {
            const bounds = slot.getBoundingClientRect()
            return event.clientX >= bounds.left && event.clientX <= bounds.right
          })
          if (index < 0) return
          const start = Math.min(index, displayed.length)
          input.setSelectionRange(start, Math.min(start + 1, displayed.length))
          sync(input)
        }}
      />
      <div className={styles.slots} aria-hidden="true">
        {Array.from({ length: maxLength }, (_, index) => {
          const selected =
            selection && index >= selection[0] && index < selection[1]
          const active =
            selected ||
            (selection &&
              selection[0] === selection[1] &&
              index === Math.min(selection[0], maxLength - 1))
          return (
            <span
              key={index}
              data-slot="input-otp-slot"
              data-active={active || undefined}
              data-selected={selected || undefined}
              className={styles.digit}
            >
              {displayed[index]}
            </span>
          )
        })}
      </div>
    </div>
  )
}

export { InputOTP }
