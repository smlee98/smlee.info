"use client"

import { useId, useRef, useState } from "react"
import { ArrowUpRight, X } from "lucide-react"

import { Button } from "./button"
import styles from "./chat-message.module.css"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover"

export type ChatSource = {
  title: string
  excerpt: string
  href: string
}

function sourceHref(href: string) {
  if (/\s|\\/.test(href)) return
  if (href.startsWith("/") && !href.startsWith("//")) return href
  try {
    const url = new URL(href)
    if (url.protocol === "https:" && !url.username && !url.password)
      return url.href
  } catch {
    return
  }
}

export function Citation({
  number,
  source,
}: {
  number: number
  source: ChatSource
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef(false)
  const href = sourceHref(source.href)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        ref={trigger}
        type="button"
        className={styles.marker}
        aria-label={number + "번 출처 · " + source.title}
      >
        {number}
      </PopoverTrigger>
      <PopoverContent
        className={styles.citationPanel}
        aria-labelledby={id}
        aria-describedby={id + "-excerpt"}
        onEscapeKeyDown={() => {
          returnFocus.current = true
        }}
        onCloseAutoFocus={(event) => {
          if (!returnFocus.current) return
          event.preventDefault()
          returnFocus.current = false
          trigger.current?.focus()
        }}
      >
        <div className={styles.heading}>
          <PopoverTitle id={id}>{source.title}</PopoverTitle>
          <Button
            type="button"
            size="icon-sm"
            aria-label="출처 닫기"
            onClick={() => {
              returnFocus.current = true
              setOpen(false)
            }}
          >
            <X aria-hidden />
          </Button>
        </div>
        <PopoverDescription id={id + "-excerpt"}>
          {source.excerpt}
        </PopoverDescription>
        {href ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            원문 보기 <ArrowUpRight aria-hidden size={16} />
            <span className="sr-only">새 창</span>
          </a>
        ) : (
          <span>원문 링크를 확인할 수 없어요.</span>
        )}
      </PopoverContent>
    </Popover>
  )
}

export function Sources({ sources }: { sources: readonly ChatSource[] }) {
  return (
    <ol className={styles.sources} aria-label="답변 출처">
      {sources.map(({ title, href }, index) => {
        const url = sourceHref(href)
        return (
          <li key={index}>
            {url ? (
              <a href={url} target="_blank" rel="noopener noreferrer">
                <span>{index + 1}</span>
                {title}
                <ArrowUpRight size={15} aria-hidden />
                <span className="sr-only">새 창</span>
              </a>
            ) : (
              <span>
                {index + 1} · {title}
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}
