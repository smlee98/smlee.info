"use client"

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "./button"
import styles from "./copy-button.module.css"

type CopyResult = "copied" | "selected" | "failed"
type Target = RefObject<HTMLElement | null>

function selectTarget(target: HTMLElement | null | undefined) {
  if (!target?.isConnected) return false
  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement
  ) {
    target.focus({ preventScroll: true })
    target.select()
    return (
      target.selectionStart === 0 && target.selectionEnd === target.value.length
    )
  }
  const selection = target.ownerDocument.getSelection()
  if (!selection) return false
  selection.selectAllChildren(target)
  return !selection.isCollapsed
}

export function useCopyText(text: string | undefined, targetRef?: Target) {
  const [state, setState] = useState<{ text?: string; result?: CopyResult }>({
    text,
  })
  const request = useRef(0)
  const timer = useRef<number | undefined>(undefined)

  if (state.text !== text) setState({ text })

  const cancel = useCallback(() => {
    request.current++
    window.clearTimeout(timer.current)
  }, [])
  useLayoutEffect(() => cancel, [text, targetRef, cancel])

  async function copy() {
    const current = ++request.current
    const target = targetRef?.current
    const value = text ?? target?.textContent
    window.clearTimeout(timer.current)
    setState({ text })
    if (!value) return

    let next: CopyResult
    try {
      await navigator.clipboard.writeText(value)
      next = "copied"
    } catch {
      if (current !== request.current || target !== targetRef?.current) return
      next = selectTarget(target) ? "selected" : "failed"
    }
    if (current !== request.current || target !== targetRef?.current) return
    setState({ text, result: next })
    timer.current = window.setTimeout(() => setState({ text }), 2400)
  }

  return { copy, result: state.result }
}

export function CopyButton({
  text,
  label,
  targetRef,
  size = "icon",
  disabled,
}: {
  text: string
  label: string
  targetRef?: Target
  size?: "icon-sm" | "icon" | "icon-lg"
  disabled?: boolean
}) {
  const { copy, result } = useCopyText(text, targetRef)
  return (
    <span className={styles.wrap} data-slot="copy-button">
      <Button
        type="button"
        size={size}
        aria-label={label}
        title={label}
        disabled={disabled || !text}
        onClick={copy}
      >
        {result === "copied" ? (
          <Check aria-hidden className={styles.check} />
        ) : (
          <Copy aria-hidden />
        )}
      </Button>
      <span
        role="status"
        className={result === "copied" || !result ? "sr-only" : styles.notice}
      >
        {result === "copied" && "복사했어요."}
        {result === "selected" && "선택한 내용을 직접 복사해 주세요."}
        {result === "failed" && "내용을 직접 선택해 복사해 주세요."}
      </span>
    </span>
  )
}
