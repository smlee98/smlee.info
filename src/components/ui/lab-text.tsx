"use client"

import { Fragment, useEffect, useState, type CSSProperties } from "react"
import { useReducedMotion } from "motion/react"

function graphemes(text: string) {
  return Array.from(
    new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(text),
    (item) => item.segment
  )
}

function typingFrames(text: string) {
  const frames: { text: string; delay: number }[] = []
  let written = ""
  for (const char of graphemes(text)) {
    const code = char.charCodeAt(0) - 0xac00
    if (char.length === 1 && code >= 0 && code < 11172) {
      const initial = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"[
        Math.floor(code / 588)
      ]
      frames.push({ text: written + initial, delay: 70 })
      if (code % 28)
        frames.push({
          text: written + String.fromCharCode(0xac00 + code - (code % 28)),
          delay: 70,
        })
    }
    written += char
    frames.push({ text: written, delay: char === "\n" ? 250 : 70 })
  }
  return frames
}

export function TextTyping({
  text,
  active = true,
}: {
  text: string
  active?: boolean
}) {
  // Key the run to content, not to each visual frame.
  return <TypingRun key={text + active} text={text} active={active} />
}

function TypingRun({ text, active }: { text: string; active: boolean }) {
  const [display, setDisplay] = useState("")
  const reduced = useReducedMotion()
  useEffect(() => {
    if (!active || reduced) return
    const frames = typingFrames(text)
    let timer: ReturnType<typeof setTimeout>
    function draw(index: number) {
      const frame = frames[index]
      if (frame)
        timer = setTimeout(() => {
          setDisplay(frame.text)
          draw(index + 1)
        }, frame.delay)
    }
    draw(0)
    return () => clearTimeout(timer)
  }, [text, active, reduced])
  return (
    <span data-slot="lab-typing">
      <span className="sr-only">{text}</span>
      <span aria-hidden className="whitespace-pre-wrap">
        {reduced || !active ? text : display}
      </span>
    </span>
  )
}

export function TextLineReveal({ lines }: { lines: readonly string[] }) {
  return (
    <div data-slot="lab-line-reveal">
      {lines.map((line, index) => (
        <span key={index} className="block overflow-hidden py-[.08em]">
          <span
            data-slot="lab-reveal-line"
            className="block"
            style={{ animationDelay: index * 150 + "ms" }}
          >
            {line}
          </span>
        </span>
      ))}
    </div>
  )
}

export function TextStagger({ text }: { text: string }) {
  return (
    <span data-slot="lab-stagger">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.split(/(\s+)/).map((word, i) =>
          /^\s+$/.test(word) ? (
            <Fragment key={i}>{word}</Fragment>
          ) : (
            <span key={i} className="inline-block whitespace-nowrap">
              {graphemes(word).map((glyph, j) => (
                <span
                  key={j}
                  data-slot="lab-glyph"
                  className="inline-block"
                  style={{
                    animationDelay:
                      Math.min(
                        640,
                        (text.split(/(\s+)/).slice(0, i).join("").length + j) *
                          40
                      ) + "ms",
                  }}
                >
                  {glyph}
                </span>
              ))}
            </span>
          )
        )}
      </span>
    </span>
  )
}

/** Use append-only chunks during one message; reset by keying to the message ID. */
export function StreamingText({
  text,
  initialSequence = false,
}: {
  text: string
  initialSequence?: boolean
}) {
  const tokens = text.match(/\s+|[^\s]+/gu) ?? []
  return (
    <span data-slot="lab-streaming-text" className="whitespace-pre-wrap">
      {/* Hidden visuals are excluded so copying/reading isn't segmented for AT. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {tokens.map((token, i) =>
          /^\s+$/.test(token) ? (
            <Fragment key={i}>{token}</Fragment>
          ) : (
            <span
              key={i}
              data-slot="lab-stream-word"
              style={
                {
                  "--word-delay":
                    (initialSequence
                      ? Math.min(1800, Math.floor(i / 2) * 60)
                      : 0) + "ms",
                } as CSSProperties
              }
            >
              {token}
            </span>
          )
        )}
      </span>
    </span>
  )
}
