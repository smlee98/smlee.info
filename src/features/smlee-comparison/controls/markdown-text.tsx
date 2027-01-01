import type { ReactNode } from "react"
import type { ElementContent, Root } from "hast"
import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { SKIP, visit } from "unist-util-visit"

import { MarkdownCode } from "./markdown-code"
import styles from "./markdown-text.module.css"

function citationMarkers() {
  return (tree: Root) => {
    visit(tree, "element", (element) => {
      if (
        element.tagName === "a" ||
        element.tagName === "code" ||
        element.properties["data-citation"]
      )
        return SKIP
      element.children = element.children.flatMap((child): ElementContent[] => {
        if (child.type !== "text" || !child.value.includes("[")) return [child]
        const parts: ElementContent[] = []
        let start = 0
        // Keep the end of the cited phrase and its reference on the same line.
        for (const match of child.value.matchAll(
          /([^\s[\]]{0,4})\[([1-9]\d*)\]/gu
        )) {
          const [text, suffix, number] = match
          if (match.index > start)
            parts.push({
              type: "text",
              value: child.value.slice(start, match.index),
            })
          parts.push({
            type: "element",
            tagName: "span",
            properties: {
              "data-citation": Number(number),
              "data-suffix": suffix,
            },
            children: [{ type: "text", value: text }],
          })
          start = match.index + text.length
        }
        if (start < child.value.length)
          parts.push({ type: "text", value: child.value.slice(start) })
        return parts
      })
    })
  }
}

export function MarkdownText({
  value,
  paper = false,
  renderCitation,
}: {
  value: string
  paper?: boolean
  renderCitation?: (number: number) => ReactNode
}) {
  return (
    <div
      className={styles.markdown}
      data-slot="markdown-text"
      data-paper={paper || undefined}
    >
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        rehypePlugins={renderCitation ? [citationMarkers] : undefined}
        components={{
          span: ({ node, children }) => {
            const number = node?.properties["data-citation"]
            if (typeof number !== "number") return children
            const marker = renderCitation?.(number)
            if (!marker) return children
            return (
              <span className={styles.cited}>
                {String(node?.properties["data-suffix"] ?? "")}
                {marker}
              </span>
            )
          },
          pre: ({ children }) => <MarkdownCode>{children}</MarkdownCode>,
          table: ({ children }) => (
            <div
              className={styles.table}
              role="group"
              aria-label="표"
              tabIndex={0}
            >
              <table>{children}</table>
            </div>
          ),
          img: ({ alt }) => <span>{alt}</span>,
          input: ({ checked }) => (
            <input
              type="checkbox"
              disabled
              checked={checked}
              aria-label={checked ? "완료" : "미완료"}
            />
          ),
        }}
      >
        {value}
      </Markdown>
    </div>
  )
}
