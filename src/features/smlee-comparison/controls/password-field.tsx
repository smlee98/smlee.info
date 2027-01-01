"use client"

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from "react"
import { Eye, EyeOff } from "lucide-react"

import { Button } from "./button"
import { Input } from "./input"
import styles from "./password-field.module.css"
import { cn } from "./utils"

type PasswordFieldProps = Omit<
  ComponentProps<"input">,
  "type" | "autoComplete"
> & {
  autoComplete?: "current-password" | "new-password"
  error?: string
}

export function PasswordField({
  id,
  ref,
  autoComplete = "current-password",
  disabled,
  error,
  className,
  "aria-describedby": description,
  "aria-invalid": invalid,
  ...props
}: PasswordFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = generatedId + "-error"
  const input = useRef<HTMLInputElement>(null)
  const selection = useRef<{
    start: number
    end: number
    direction: "forward" | "backward" | "none"
  } | null>(null)
  const [visible, setVisible] = useState(false)
  const shown = !disabled && visible
  if (disabled && visible) setVisible(false)

  useLayoutEffect(() => {
    const field = input.current
    const range = selection.current
    selection.current = null
    if (!field || !range) return
    // A browser can reset the selection after switching the native input type.
    const frame = requestAnimationFrame(() => {
      field.setSelectionRange(range.start, range.end, range.direction)
    })
    return () => cancelAnimationFrame(frame)
  }, [shown])

  function toggle() {
    const field = input.current
    if (!field) return
    selection.current = {
      start: field.selectionStart ?? 0,
      end: field.selectionEnd ?? 0,
      direction: field.selectionDirection ?? "none",
    }
    setVisible((value) => !value)
  }

  return (
    <div className={styles.field} data-slot="password-field">
      <div className={styles.control}>
        <Input
          {...props}
          ref={(node) => {
            input.current = node
            if (typeof ref === "function") return ref(node)
            if (ref) ref.current = node
          }}
          id={inputId}
          className={cn(styles.input, className)}
          type={shown ? "text" : "password"}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          disabled={disabled}
          aria-invalid={error ? true : invalid}
          aria-describedby={
            error
              ? [description, errorId].filter(Boolean).join(" ")
              : description
          }
        />
        <Button
          type="button"
          size="icon"
          aria-controls={inputId}
          aria-label={shown ? "비밀번호 숨기기" : "비밀번호 보기"}
          disabled={disabled}
          onMouseDown={(event) => {
            if (input.current === document.activeElement) event.preventDefault()
          }}
          onClick={toggle}
        >
          {shown ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
        </Button>
      </div>
      <span role="status" id={errorId} className={styles.error}>
        {error}
      </span>
    </div>
  )
}
