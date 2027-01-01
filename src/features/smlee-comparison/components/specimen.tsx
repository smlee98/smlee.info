"use client"

import { useId, useRef, useState, type ReactNode } from "react"
import { Check, ChevronDown, CodeXml, Copy } from "lucide-react"

import { colorStyle, getPalette, siteColorStyle } from "../color-tokens"
import { useCopyText } from "../controls/copy-button"
import { useContrastPreference } from "../guide/article-tools"
import article from "../guide/article.module.css"
import styles from "./specimen.module.css"

const contrastColorStyle = colorStyle(
  getPalette("light", true),
  getPalette("dark", true)
)

export function PreviewSurface({ children }: { children: ReactNode }) {
  const contrast = useContrastPreference()
  return (
    <div
      className={article.article}
      style={contrast ? contrastColorStyle : siteColorStyle}
      data-contrast={contrast}
    >
      <div data-direction="1" data-reduced="false" className={styles.surface}>
        {children}
      </div>
    </div>
  )
}

function SourceCode({ source }: { source: string }) {
  const code = useRef<HTMLElement>(null)
  const { copy, result } = useCopyText(source, code)

  return (
    <div className={styles.snippet}>
      <span>SMLEE 프로젝트 예제</span>
      <button type="button" onClick={copy} aria-label="코드 복사">
        {result === "copied" ? (
          <Check size={16} aria-hidden />
        ) : (
          <Copy size={16} aria-hidden />
        )}
        복사
      </button>
      <pre>
        <code ref={code}>{source}</code>
      </pre>
      <span
        role="status"
        className={result && result !== "copied" ? styles.notice : "sr-only"}
      >
        {result === "copied"
          ? "코드를 복사했어요."
          : result === "selected"
            ? "선택한 코드를 직접 복사해 주세요."
            : result === "failed"
              ? "코드를 직접 선택해 복사해 주세요."
              : ""}
      </span>
    </div>
  )
}

export function Specimen({
  children,
  source,
  tools,
}: {
  children: ReactNode
  source: string
  tools?: ReactNode
}) {
  const id = useId()
  const [expanded, setExpanded] = useState(false)

  return (
    <PreviewSurface>
      <div className={styles.frame}>
        <div className={styles.canvas}>{children}</div>
        <div className={styles.footer}>
          {tools}
          <button
            className={styles.disclosure}
            type="button"
            aria-expanded={expanded}
            aria-controls={id}
            onClick={() => setExpanded(!expanded)}
          >
            <CodeXml size={17} aria-hidden />
            {expanded ? "코드 접기" : "코드 보기"}
            <ChevronDown size={15} aria-hidden />
          </button>
        </div>
        <div id={id} hidden={!expanded}>
          {expanded && <SourceCode key={source} source={source} />}
        </div>
      </div>
    </PreviewSurface>
  )
}
