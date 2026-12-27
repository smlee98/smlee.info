"use client"

import { useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

export default function Example() {
  const [open, setOpen] = useState(false)
  const [reading, setReading] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const link = useRef<HTMLAnchorElement>(null)
  const id = useId()
  const returning = useRef(false)
  const closeOnTap = useRef(false)
  function close() {
    setOpen(false)
    returning.current = true
    trigger.current?.focus({ preventScroll: true })
    returning.current = false
  }
  return (
    <div className="grid w-full max-w-64 justify-items-center gap-3 text-center">
      <p className="text-sm font-medium">디자인 시스템 사용 가이드</p>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span>작성자</span>
        <HoverCard
          open={open}
          onOpenChange={setOpen}
          openDelay={240}
          closeDelay={250}
        >
          <HoverCardTrigger asChild>
            <Button
              type="button"
              variant="outline"
              aria-label="이승민 프로필"
              ref={trigger}
              aria-expanded={open}
              aria-controls={open ? id + "-preview" : undefined}
              onPointerDown={(event) => {
                closeOnTap.current = event.pointerType === "touch" && open
              }}
              onPointerCancel={() => {
                closeOnTap.current = false
              }}
              onFocus={(event) => {
                // Leave the delay to hover. A queued focus timer would reopen
                // the card after a quick Escape or a second tap.
                event.preventDefault()
                if (!returning.current) setOpen(true)
              }}
              onBlur={(event) => {
                if (event.relatedTarget === link.current && link.current)
                  event.preventDefault()
              }}
              onKeyDown={(event) => {
                if (
                  event.key === "Tab" &&
                  !event.shiftKey &&
                  open &&
                  link.current
                ) {
                  event.preventDefault()
                  link.current.focus()
                }
              }}
              onClick={() => {
                setOpen(!closeOnTap.current)
                closeOnTap.current = false
              }}
            >
              이승민
            </Button>
          </HoverCardTrigger>
          <HoverCardContent
            id={id + "-preview"}
            className="flex w-60 items-start gap-3 p-4"
            collisionPadding={12}
            sideOffset={8}
            onEscapeKeyDown={(e) => {
              e.preventDefault()
              close()
            }}
            onPointerLeave={(event) => {
              if (link.current === document.activeElement)
                event.preventDefault()
            }}
          >
            <span
              aria-hidden
              className="grid size-9 place-items-center rounded-full bg-muted"
            >
              승
            </span>
            <div>
              <p className="text-sm font-semibold">이승민</p>
              <p className="text-xs text-muted-foreground">
                프론트엔드 엔지니어
              </p>
              <a
                ref={link}
                href={"#" + id}
                className="mt-2 inline-flex min-h-8 items-center rounded-md text-xs font-medium text-(--ui-secondary-fg,var(--foreground)) underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
                onClick={(event) => {
                  event.preventDefault()
                  setReading(true)
                  close()
                }}
                onBlur={(event) => {
                  if (event.relatedTarget !== trigger.current) setOpen(false)
                }}
                onKeyDown={(event) => {
                  if (event.key === "Tab" && event.shiftKey) {
                    event.preventDefault()
                    trigger.current?.focus()
                  }
                }}
              >
                가이드 요약 읽기
              </a>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
      {reading && (
        <p
          id={id}
          role="status"
          className="rounded-xl bg-muted/60 p-3 text-start text-xs/5 break-keep text-muted-foreground"
        >
          컴포넌트를 직접 써 본 뒤 사용법과 설치 코드를 살펴보세요.
        </p>
      )}
    </div>
  )
}
