import Markdown from "react-markdown"
import remarkGfm from "remark-gfm"

import { MarkdownCode } from "./markdown-code"
import styles from "./markdown-text.module.css"

export function MarkdownText({
  value,
  paper = false,
}: {
  value: string
  paper?: boolean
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
        components={{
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
