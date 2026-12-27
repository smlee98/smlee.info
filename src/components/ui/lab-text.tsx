"use client"

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react"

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

type TypingProps = {
  text: string
  active?: boolean
  paused?: boolean
  onComplete?: () => void
}
export function TextTyping({ text, active = true, ...props }: TypingProps) {
  return (
    <TypingRun key={text + active} text={text} active={active} {...props} />
  )
}

function TypingRun({ text, active, paused, onComplete }: TypingProps) {
  const node = useRef<HTMLSpanElement>(null)
  const next = useRef(0)
  const notify = useRef(onComplete)
  const [display, setDisplay] = useState("")
  const frames = useMemo(
    () => (active ? typingFrames(text) : []),
    [active, text]
  )
  useEffect(() => {
    notify.current = onComplete
  }, [onComplete])
  useEffect(() => {
    if (!active || !frames.length || next.current >= frames.length) return
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scope = node.current?.closest("[data-ui-motion]")
    let timer: ReturnType<typeof setTimeout>
    function draw() {
      clearTimeout(timer)
      if (next.current >= frames.length) return
      if (media.matches || scope?.getAttribute("data-ui-motion") === "reduce") {
        next.current = frames.length
        setDisplay(text)
        notify.current?.()
        return
      }
      if (paused) return
      const frame = frames[next.current]
      timer = setTimeout(() => {
        next.current += 1
        setDisplay(frame.text)
        if (next.current === frames.length) notify.current?.()
        else draw()
      }, frame.delay)
    }
    const observer = scope ? new MutationObserver(draw) : undefined
    if (scope)
      observer?.observe(scope, {
        attributes: true,
        attributeFilter: ["data-ui-motion"],
      })
    media.addEventListener("change", draw)
    draw()
    return () => {
      clearTimeout(timer)
      observer?.disconnect()
      media.removeEventListener("change", draw)
    }
  }, [active, paused, text, frames])
  const typing = active && display !== text
  return (
    <span
      ref={node}
      data-slot="lab-typing"
      className="inline-grid max-w-full align-top whitespace-pre-wrap"
    >
      <span className="sr-only select-none">{text}</span>
      <span
        className="invisible col-start-1 row-start-1 select-none before:content-[attr(data-reserve)]"
        data-reserve={text}
      />
      <span
        aria-hidden
        data-typing={typing ? "" : undefined}
        className="col-start-1 row-start-1 data-typing:after:-me-[2px] data-typing:after:inline-block data-typing:after:h-[.95em] data-typing:after:w-[2px] data-typing:after:translate-y-[.12em] data-typing:after:rounded-full data-typing:after:bg-[var(--ui-action,currentColor)]"
      >
        {active ? display : text}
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
            style={{
              animationDelay:
                Math.round(
                  index * Math.min(150, 640 / Math.max(1, lines.length - 1))
                ) + "ms",
            }}
          >
            {line}
          </span>
        </span>
      ))}
    </div>
  )
}

export function TextStagger({
  text,
  delay = 0,
}: {
  text: string
  delay?: number
}) {
  const parts: { word: string; letters: string[]; start: number }[] = []
  let count = 0
  for (const word of text.split(/(\s+)/)) {
    if (!word) continue
    const letters = graphemes(word)
    parts.push({ word, letters, start: count })
    count += letters.length
  }
  const step = Math.min(40, 760 / Math.max(1, count - 1))
  return (
    <span data-slot="lab-stagger">
      <span className="sr-only select-none">{text}</span>
      <span aria-hidden>
        {parts.map(({ word, letters, start }, i) => {
          if (!word || /^\s+$/.test(word))
            return <Fragment key={i}>{word}</Fragment>
          return (
            <span key={i} className="inline-block max-w-full">
              {letters.map((glyph, j) => (
                <span
                  key={j}
                  data-slot="lab-glyph"
                  className="inline-block"
                  style={{
                    animationDelay:
                      Math.round(delay + (start + j) * step) + "ms",
                  }}
                >
                  {glyph}
                </span>
              ))}
            </span>
          )
        })}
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
  // A chunk may stop between the two code units of an emoji. Render only its complete prefix.
  const visible = text.replace(/(?:\u200D|[\uD800-\uDBFF])+$/u, "")
  const tokens = visible.match(/\s+|[^\s]+/gu) ?? []
  return (
    <span data-slot="lab-streaming-text" className="whitespace-pre-wrap">
      {/* Hidden visuals are excluded so copying/reading isn't segmented for AT. */}
      <span className="sr-only select-none">{visible}</span>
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
