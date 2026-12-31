// Adapted from src/components/ui/chat-format.tsx
"use client"

import { Children, isValidElement, useState, type ReactNode } from "react"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { ActionButton as Action } from "@/features/smlee/components/button"

import type { MarkdownProps } from "./props"

import "./style.css"

function separateTables(markdown: string) {
  let fence: string | undefined
  const lines = markdown.split("\n")
  return lines
    .map((line, index) => {
      const marker = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1]
      if (fence) {
        if (marker?.startsWith(fence) && line.trim() === marker)
          fence = undefined
        return line
      }
      if (marker) fence = marker
      if (
        /^\s*\|/.test(line) &&
        /^\s*\|\s*:?-{3,}/.test(lines[index + 1] ?? "") &&
        lines[index - 1]?.trim()
      ) {
        return "\n" + line
      }
      return line
    })
    .join("\n")
}

function MarkdownRoot({
  children,
  className,
  onCopy,
}: {
  children: string
  className?: string
  onCopy?: (text: string, language: string) => ReactNode
}) {
  return (
    <div data-slot="chat-markdown" className={className}>
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        disallowedElements={["img"]}
        components={{
          table({ children: contents }) {
            return (
              <div
                className="smlee-markdown-table"
                tabIndex={0}
                role="region"
                aria-label="마크다운 표"
              >
                <table>{contents}</table>
              </div>
            )
          },
          pre({ children: contents }) {
            const child = Children.toArray(contents)[0]
            if (
              isValidElement<{ className?: string; children?: ReactNode }>(
                child
              ) &&
              typeof child.props.children === "string"
            )
              return (
                onCopy?.(
                  child.props.children.replace(/\n$/, ""),
                  child.props.className?.match(/language-(\S+)/)?.[1] ?? "코드"
                ) ?? <pre>{contents}</pre>
              )
            return <pre>{contents}</pre>
          },
          code({ children: contents, className: name }) {
            return <code className={name}>{contents}</code>
          },
        }}
      >
        {separateTables(children)}
      </ReactMarkdown>
    </div>
  )
}
export { MarkdownRoot }

export function Markdown({
  source,
  summary,
  onCopy,
  onOpenSummary,
}: MarkdownProps) {
  const [notice, set] = useState("")
  return (
    <article className="smlee-markdown">
      {summary && (
        <details
          onToggle={(e) => {
            if (e.currentTarget.open) onOpenSummary?.()
          }}
        >
          <summary>요약 읽기</summary>
          {summary}
        </details>
      )}
      <MarkdownRoot
        onCopy={(text, language) => (
          <div>
            <div className="smlee-row">
              <strong>{language}</strong>
              <Action
                variant="secondary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(text)
                    onCopy?.(text)
                    set("복사했어요.")
                  } catch {
                    set("복사 권한을 확인해 주세요.")
                  }
                }}
              >
                복사
              </Action>
            </div>
            <pre tabIndex={0}>
              <code>{text}</code>
            </pre>
          </div>
        )}
      >
        {source}
      </MarkdownRoot>
      <output>{notice}</output>
    </article>
  )
}
