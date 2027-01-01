"use client"

import {
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { Check, Copy } from "lucide-react"

import { Button } from "./button"
import styles from "./markdown-code.module.css"

export function MarkdownCode({ children }: { children: ReactNode }) {
  const pre = useRef<HTMLPreElement>(null)
  const [result, setResult] = useState<"copied" | "selected" | "failed">()
  const language = isValidElement<{ className?: string }>(children)
    ? children.props.className?.match(/(?:^|\s)language-(\S+)/)?.[1]
    : undefined

  useEffect(() => {
    if (!result) return
    const timer = window.setTimeout(() => setResult(undefined), 2400)
    return () => window.clearTimeout(timer)
  }, [result])

  async function copy() {
    const code = pre.current?.querySelector("code")
    if (!code) return
    try {
      await navigator.clipboard.writeText(code.textContent ?? "")
      setResult("copied")
    } catch {
      const selection = window.getSelection()
      if (selection) {
        selection.selectAllChildren(code)
        setResult("selected")
      } else {
        setResult("failed")
      }
    }
  }

  return (
    <figure className={styles.block}>
      <figcaption className={styles.header}>
        <span>{language ?? "text"}</span>
        <span
          role="status"
          className={result === "copied" ? "sr-only" : undefined}
        >
          {result === "copied" && "복사했어요."}
          {result === "selected" && "선택한 코드를 직접 복사해 주세요."}
          {result === "failed" && "코드를 직접 선택해 복사해 주세요."}
        </span>
        <Button
          type="button"
          size="icon-sm"
          aria-label="코드 블록 복사"
          onClick={copy}
        >
          {result === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
        </Button>
      </figcaption>
      <pre ref={pre} tabIndex={0}>
        {children}
      </pre>
    </figure>
  )
}
