"use client"

import {
  Fragment,
  memo,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react"

import type { tokenize } from "./code-tokens"

type Lines = Awaited<ReturnType<typeof tokenize>>

export const CodeView = memo(function CodeView({
  code,
  wrap,
  expanded,
}: {
  code: string
  wrap: boolean
  expanded: boolean
}) {
  const root = useRef<HTMLPreElement>(null)
  const [near, setNear] = useState(false)
  const [result, setResult] = useState<{ source: string; lines: Lines }>()
  useEffect(() => {
    const node = root.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          observer.disconnect()
          setNear(true)
        }
      },
      { rootMargin: "300px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (!near || !code) return
    let active = true
    // Plain text stays current while typing or moving a slider, even offline.
    const timer = setTimeout(() => {
      import("./code-tokens")
        .then(({ tokenize }) => (active ? tokenize(code) : undefined))
        .then((lines) => {
          if (active && lines) setResult({ source: code, lines })
        })
        .catch(() => {
          /* Highlighting is optional; the original code is still usable. */
        })
    }, 100)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [code, near])
  const tokens = result?.source === code ? result.lines : undefined
  return (
    <pre
      ref={root}
      tabIndex={0}
      data-example=""
      className="showcase-doc-snippet"
      aria-label="사용 예제 코드"
      aria-busy={!code}
      data-wrap={wrap}
      data-expanded={expanded}
    >
      {code ? (
        <code>
          {code.split("\n").map((line, i) => (
            <Fragment key={i}>
              {i > 0 ? "\n" : null}
              <span className="source-line" data-number={i + 1}>
                {tokens?.[i]?.map(({ content, htmlStyle }, index) => (
                  <span
                    key={index}
                    style={
                      {
                        "--token": htmlStyle?.color,
                        "--night-token": htmlStyle?.["--shiki-dark"],
                      } as CSSProperties
                    }
                  >
                    {content}
                  </span>
                )) ?? line}
              </span>
            </Fragment>
          ))}
        </code>
      ) : (
        "불러오는 중…"
      )}
    </pre>
  )
})
