"use client"

import { useEffect, useId, useRef, useState, type ComponentProps } from "react"

import { cn } from "@/lib/utils"

export function InputOTP({
  maxLength = 6,
  value,
  defaultValue = "",
  onChange,
  className,
  id,
  inputMode = "numeric",
  ref,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "defaultValue"> & {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
}) {
  const generated = useId()
  const control = useRef<HTMLInputElement | null>(null)
  const [draft, setDraft] = useState(defaultValue)
  const [caret, setCaret] = useState<number | null>(null)
  const displayed = (value ?? draft).slice(0, maxLength)
  const activeSlot = caret === null ? null : Math.min(caret, maxLength - 1)
  const inputId = id ?? generated

  function syncCaret(input: HTMLInputElement) {
    setCaret(
      (input.selectionDirection === "backward"
        ? input.selectionStart
        : input.selectionEnd) ?? input.value.length
    )
  }

  useEffect(() => {
    const input = control.current
    const form = input?.form
    if (!input || !form || value !== undefined) return
    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented) setDraft(input.defaultValue)
      })
    }
    form.addEventListener("reset", reset)
    return () => form.removeEventListener("reset", reset)
  }, [props.form, value])
  return (
    <div
      data-slot="input-otp"
      className={cn(
        "relative inline-flex max-w-full gap-1 rounded-xl",
        className
      )}
    >
      <input
        {...props}
        ref={(node) => {
          control.current = node
          if (typeof ref === "function") return ref(node)
          if (ref) ref.current = node
        }}
        id={inputId}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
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
          if (value === undefined) element.value = next
          setDraft(next)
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
          setDraft(next)
          onChange?.(next)
        }}
        onFocus={(e) => {
          if (value === undefined) setDraft(e.currentTarget.value)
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
        className="absolute inset-0 z-10 size-full cursor-text opacity-0"
      />
      <span
        aria-hidden
        className="pointer-events-none relative flex min-w-0 gap-1"
      >
        {Array.from({ length: maxLength }, (_, index) => (
          <span
            key={index}
            data-slot="input-otp-slot"
            data-active={index === activeSlot || undefined}
            className={cn(
              "grid size-8 min-w-0 place-items-center rounded-lg border border-input bg-[var(--ui-field,var(--card))] text-sm font-semibold tabular-nums pointer-coarse:h-10",
              index === activeSlot &&
                "border-[var(--ui-focus,var(--ring))] outline-1 outline-[var(--ui-focus,var(--ring))]"
            )}
          >
            {displayed[index] ?? ""}
          </span>
        ))}
      </span>
    </div>
  )
}
