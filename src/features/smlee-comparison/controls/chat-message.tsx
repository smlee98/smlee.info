"use client"

import { useRef, useState, type ComponentProps } from "react"
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react"

import { Button } from "./button"
import styles from "./chat-message.module.css"
import { Citation, Sources, type ChatSource } from "./citation"
import { useCopyText } from "./copy-button"
import { MarkdownText } from "./markdown-text"

function ItemGroup(props: ComponentProps<"div">) {
  return (
    <div
      role="list"
      data-slot="item-group"
      className={styles.thread}
      {...props}
    />
  )
}

function Item(props: ComponentProps<"div">) {
  return <div role="listitem" data-slot="item" {...props} />
}

function ItemContent(props: ComponentProps<"div">) {
  return <div data-slot="item-content" className={styles.content} {...props} />
}

function ItemActions(props: ComponentProps<"div">) {
  return <div data-slot="item-actions" className={styles.actions} {...props} />
}

type ChatMessageProps = {
  question: string
  replies: readonly [string, ...string[]]
  sources?: readonly ChatSource[]
  quote?: string
  compact?: boolean
}

export function ChatMessage({
  question,
  replies,
  sources,
  quote,
  compact = false,
}: ChatMessageProps) {
  const [index, setIndex] = useState(0)
  const [ratings, setRatings] = useState<
    Record<number, "up" | "down" | undefined>
  >({})
  const content = useRef<HTMLDivElement>(null)
  const previous = useRef<HTMLButtonElement>(null)
  const following = useRef<HTMLButtonElement>(null)
  const current = Math.min(index, replies.length - 1)
  const rating = ratings[current]
  const { copy, result } = useCopyText(replies[current], content)

  function rate(value: "up" | "down") {
    setRatings({ ...ratings, [current]: rating === value ? undefined : value })
  }

  function move(next: number) {
    if (next === 0) following.current?.focus()
    if (next === replies.length - 1) previous.current?.focus()
    setIndex(next)
  }

  return (
    <div
      data-slot="chat-message"
      data-compact={compact}
      className={styles.chat}
    >
      <ItemGroup aria-label="대화">
        <Item className={styles.question}>
          <ItemContent>
            <span className="sr-only">내 질문</span>
            {quote && <blockquote>{quote}</blockquote>}
            {question}
          </ItemContent>
        </Item>
        <Item className={styles.reply}>
          <span className="sr-only">답변</span>
          <ItemContent aria-live="polite">
            <div key={replies[current]} ref={content}>
              <MarkdownText
                value={replies[current]}
                renderCitation={
                  sources?.length
                    ? (number) => {
                        const source = sources[number - 1]
                        return (
                          source && <Citation number={number} source={source} />
                        )
                      }
                    : undefined
                }
              />
            </div>
            {sources?.length ? <Sources sources={sources} /> : null}
          </ItemContent>
          <ItemActions>
            <Button
              type="button"
              size="icon-sm"
              aria-label="답변 복사"
              title="답변 복사"
              onClick={copy}
            >
              {result === "copied" ? (
                <Check aria-hidden className={styles.checked} />
              ) : (
                <Copy aria-hidden />
              )}
            </Button>
            <Button
              type="button"
              size="icon-sm"
              aria-label="도움이 됐어요"
              title="도움이 됐어요"
              aria-pressed={rating === "up"}
              onClick={() => rate("up")}
            >
              <ThumbsUp aria-hidden className={styles.positive} />
            </Button>
            <Button
              type="button"
              size="icon-sm"
              aria-label="아쉬워요"
              title="아쉬워요"
              aria-pressed={rating === "down"}
              onClick={() => rate("down")}
            >
              <ThumbsDown aria-hidden className={styles.negative} />
            </Button>
            {replies.length > 1 && (
              <div
                className={styles.branches}
                role="group"
                aria-label="답변 비교"
              >
                <Button
                  type="button"
                  size="icon-sm"
                  aria-label="이전 답변"
                  ref={previous}
                  disabled={current === 0}
                  onClick={() => move(current - 1)}
                >
                  <ChevronLeft aria-hidden />
                </Button>
                <span>
                  {current + 1} / {replies.length}
                </span>
                <Button
                  type="button"
                  size="icon-sm"
                  aria-label="다음 답변"
                  ref={following}
                  disabled={current === replies.length - 1}
                  onClick={() => move(current + 1)}
                >
                  <ChevronRight aria-hidden />
                </Button>
              </div>
            )}
          </ItemActions>
          <span
            role="status"
            className={
              result && result !== "copied" ? styles.copyStatus : "sr-only"
            }
          >
            {result === "copied" && "답변을 복사했어요."}
            {result === "selected" && "선택한 답변을 직접 복사해 주세요."}
            {result === "failed" && "답변을 직접 선택해 복사해 주세요."}
          </span>
        </Item>
      </ItemGroup>
    </div>
  )
}
