"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowRight, Search, X } from "lucide-react"

import { Button } from "../controls"
import { saveDelay } from "../state"
import { useAppearance, useCopy } from "./article-tools"
import shared from "./color.module.css"
import { getTokens, searchTokens, type GuideToken } from "./token-data"
import styles from "./tokens.module.css"
import { documents } from "./topics"

function TokenList({ tokens }: { tokens: GuideToken[] }) {
  const [query, setQuery] = useState("")
  const field = useRef<HTMLInputElement>(null)
  const matches = searchTokens(tokens, query)
  function clear() {
    setQuery("")
    field.current?.focus()
  }

  return (
    <>
      <div className={styles.search}>
        <Search size={20} aria-hidden />
        <input
          ref={field}
          type="search"
          aria-label="토큰 검색"
          placeholder="이름, 용도, 값으로 검색"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape" && !event.nativeEvent.isComposing)
              clear()
          }}
        />
        {query && (
          <button type="button" aria-label="검색어 지우기" onClick={clear}>
            <X size={18} aria-hidden />
          </button>
        )}
      </div>
      <p className={styles.count} role="status">
        전체 {tokens.length}개 중 {matches.length}개
      </p>
      {matches.length === 0 ? (
        <p>일치하는 토큰이 없어요. ‘버튼’이나 ‘12px’로 검색해 보세요.</p>
      ) : (
        <TokenRows key={query + ":" + tokens[0].value} matches={matches} />
      )}
    </>
  )
}

function TokenRows({ matches }: { matches: GuideToken[] }) {
  const { copyButton, result } = useCopy()
  return (
    <>
      <div className={styles.labels}>
        <span>용도와 이름</span>
        <span>기본 토큰</span>
        <span>값</span>
      </div>
      <p className={styles.order}>용도와 이름, 기본 토큰, 값 순서로 보여요.</p>
      <dl className={styles.list}>
        {matches.map(({ name, variable, label, base, value, category }) => (
          <div key={name} className={styles.row}>
            <dt>
              <span>
                {label}
                {variable && variable !== "--" + name && (
                  <code className={styles.role}> {name}</code>
                )}
              </span>
              {copyButton(
                name,
                (variable ?? name) + " 이름 복사",
                "name",
                variable ?? name
              )}
            </dt>
            <dd>
              {base
                ? copyButton(name, base + " 기본 토큰 복사", "base", base)
                : "—"}
            </dd>
            <dd className={name === "switch-curve" ? styles.curve : undefined}>
              {copyButton(name, name + " " + value + " 복사", "value", value)}
              {category.endsWith("색상") && (
                <span
                  className={styles.swatch}
                  style={{ background: value }}
                  aria-hidden
                />
              )}
            </dd>
            {result?.role === name && !result.copied && (
              <dd role="status" className={styles.notice}>
                자동 복사가 안 돼요. 선택한 텍스트를 직접 복사해 주세요.
              </dd>
            )}
          </div>
        ))}
      </dl>
      <span className={shared.visuallyHidden} role="status">
        {result?.copied &&
          (result.kind === "value"
            ? "값을 복사했어요."
            : "토큰 이름을 복사했어요.")}
      </span>
    </>
  )
}

export function TokensArticle() {
  const [status, setStatus] = useState<"idle" | "saving" | "success">("idle")
  useEffect(() => {
    if (status === "idle") return
    const timer = window.setTimeout(
      () => setStatus(status === "saving" ? "success" : "idle"),
      status === "saving" ? saveDelay : 1600
    )
    return () => window.clearTimeout(timer)
  }, [status])
  const { tools, theme, contrast, style } = useAppearance()
  const tokens = getTokens(theme, contrast)
  const primary = tokens.find((token) => token.name === "primary")!
  const foreground = tokens.find((token) => token.name === "on-primary")!
  const radius = tokens.find((token) => token.name === "button-radius")!
  return (
    <div className={shared.article}>
      <section>
        <h2 id="structure">기본 토큰과 의미 토큰</h2>
        <p>기본 토큰은 값의 이름이고, 의미 토큰은 쓰임을 나타내요.</p>
        {tools}
        <div className={styles.mapping} style={style}>
          <div>
            <span>색상값</span>
            <strong>
              <span
                className={styles.swatch}
                aria-hidden
                style={{ background: primary.value }}
              />
              {primary.value}
            </strong>
          </div>
          <ArrowRight aria-hidden size={18} />
          <div>
            <span>기본 토큰</span>
            <code>{primary.base}</code>
          </div>
          <ArrowRight aria-hidden size={18} />
          <div>
            <span>의미 토큰</span>
            <code>primary</code>
          </div>
        </div>
        <p>
          화면 밝기에 따라 <code>primary</code>에 연결된 파랑이 바뀌어요.
        </p>
      </section>
      <section>
        <h2 id="example">버튼에 적용하기</h2>
        <p>
          저장 버튼의 배경은 <code>primary</code>로, 글자는{" "}
          <code>on-primary</code>로 정해요. 두 색을 함께 바꾸면 어두운
          화면에서도 글자가 잘 보여요.
        </p>
        <div className={styles.example} style={style} data-contrast={contrast}>
          <div data-direction="1">
            <Button
              variant="short"
              direction="1"
              type="button"
              status={status}
              onClick={() => setStatus("saving")}
            >
              저장
            </Button>
          </div>
          <span className={shared.visuallyHidden} role="status">
            {status === "saving"
              ? "저장 중이에요."
              : status === "success"
                ? "저장했어요."
                : ""}
          </span>
          <dl>
            {[primary, foreground].map((token) => (
              <div key={token.name}>
                <dt>{token.name}</dt>
                <dd>
                  {token.base} <span>{token.value}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p>
          큰 버튼의 모서리는 {radius.value}예요. 중간 버튼은 12px, 작은 버튼은
          10px로 줄여요.
        </p>
        <Link className={styles.link} href={documents.color.href}>
          색상과 글자 대비 살펴보기 <ArrowRight size={16} aria-hidden />
        </Link>
      </section>
      <section>
        <h2 id="reference">토큰 찾기</h2>
        <p>
          이름이나 값을 눌러 복사해요. 기본 글자색은 <code>text</code>로 찾고,
          CSS에서는 <code>--ink</code>를 써요.
        </p>
        <TokenList tokens={tokens} />
      </section>
    </div>
  )
}
