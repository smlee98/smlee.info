"use client"

import { useEffect, useState, type ComponentProps } from "react"
import { Pause, Play, RotateCcw } from "lucide-react"

import { Button } from "./button"
import styles from "./streaming-text.module.css"

function ItemDescription(props: ComponentProps<"p">) {
  return <p data-slot="item-description" className={styles.text} {...props} />
}

type StreamingTextProps = {
  text: string
  interval?: number
  compact?: boolean
}

export function StreamingText({
  text,
  interval = 220,
  compact = false,
}: StreamingTextProps) {
  return (
    <Playback key={text} text={text} interval={interval} compact={compact} />
  )
}

function Playback({ text, interval, compact }: Required<StreamingTextProps>) {
  const words = text.match(/^\s*\S+\s*|\S+\s*/gu) ?? []
  const [count, setCount] = useState<number | null>(
    compact && words.length > 1 ? Math.ceil(words.length / 2) : null
  )
  const [running, setRunning] = useState(false)
  const [playback, setPlayback] = useState(0)
  const finished = count === null || count >= words.length
  const visible = finished ? words.length : count
  const active = running && !finished

  useEffect(() => {
    if (!active) return
    const timer = window.setTimeout(
      () => {
        setCount(visible + 1)
        if (visible + 1 >= words.length) setRunning(false)
      },
      Math.max(40, interval)
    )
    return () => window.clearTimeout(timer)
  }, [active, visible, interval, words.length])

  function toggle() {
    if (active) {
      setRunning(false)
      return
    }
    if (finished) {
      setCount(1)
      setPlayback((value) => value + 1)
    }
    setRunning(true)
  }

  const label = active ? "중지" : finished ? "다시 보기" : "계속"
  return (
    <div
      className={styles.stream}
      data-slot="streaming-text"
      data-compact={compact}
      data-running={active}
      onKeyDown={(event) => {
        if (active && event.key === "Escape") {
          event.preventDefault()
          setRunning(false)
        }
      }}
    >
      <ItemDescription>
        {count === null ? (
          text
        ) : (
          <>
            {words.slice(0, visible).map((word, index) => (
              <span
                key={playback + "-" + index}
                className={styles.word}
                data-latest={index === visible - 1 || undefined}
                style={{
                  animationDuration:
                    Math.max(300, Math.min(650, interval * 2.5)) + "ms",
                }}
              >
                {word.trimEnd()}
                {index === visible - 1 && active && (
                  <span className={styles.cursor} aria-hidden />
                )}
                {word.slice(word.trimEnd().length)}
              </span>
            ))}
            <span aria-hidden className={styles.pending}>
              {words.slice(visible).join("")}
            </span>
          </>
        )}
      </ItemDescription>
      <div className={styles.controls}>
        <Button
          type="button"
          size="sm"
          variant="weak"
          color="dark"
          onClick={toggle}
          aria-keyshortcuts={active ? "Escape" : undefined}
          disabled={words.length < 2}
        >
          {active ? (
            <Pause aria-hidden />
          ) : finished ? (
            <RotateCcw aria-hidden />
          ) : (
            <Play aria-hidden />
          )}
          {label}
        </Button>
        <span role="status" className="sr-only">
          {active ? "작성 중" : finished ? "작성 완료" : "일시 중지"}
        </span>
      </div>
    </div>
  )
}
