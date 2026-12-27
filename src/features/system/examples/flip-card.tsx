"use client"

import { useRef, useState } from "react"
import { ArrowRightLeft, Bookmark, MapPin } from "lucide-react"

import { Button } from "@/components/ui/button"
import { FlipCard } from "@/components/ui/lab-motion"

const face =
  "grid size-full min-h-28 content-between gap-3 rounded-[18px] p-4 text-start"

export default function Example() {
  const [flipped, setFlipped] = useState(false)
  const [saved, setSaved] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const bookmark = useRef<HTMLButtonElement>(null)
  const enterBack = useRef(false)
  return (
    <div className="w-full max-w-56">
      <div className="relative">
        <button
          type="button"
          ref={trigger}
          aria-label="여행 카드 뒤집기"
          aria-pressed={flipped}
          className="absolute inset-0 cursor-pointer rounded-[18px] outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() => {
            enterBack.current = false
            setFlipped((old) => !old)
          }}
          onKeyDown={(event) => {
            if (!flipped || event.key !== "Tab" || event.shiftKey) return
            const moving = event.currentTarget.parentElement?.querySelector(
              "[data-slot=lab-flip-card][data-turning]"
            )
            if (!moving) return
            // Finish the physical turn before handing a fast Tab to the back face.
            event.preventDefault()
            enterBack.current = true
            moving.getAnimations().forEach((animation) => animation.finish())
          }}
        />
        <FlipCard
          className="pointer-events-none"
          flipped={flipped}
          onSettled={(back) => {
            if (
              back &&
              enterBack.current &&
              document.activeElement === trigger.current
            )
              bookmark.current?.focus({ preventScroll: true })
            enterBack.current = false
          }}
          front={
            <div
              className={
                face +
                " bg-[var(--ui-solid,var(--ui-action,var(--primary)))] text-[color:var(--ui-action-fg,var(--primary-foreground))]"
              }
            >
              <div className="flex items-center justify-between gap-2">
                <MapPin aria-hidden size={18} />
                <ArrowRightLeft aria-hidden size={15} />
              </div>
              <strong className="text-base font-semibold">
                주말에 한강 걷기
              </strong>
            </div>
          }
          back={
            <div
              className={
                face +
                " border border-border bg-popover text-popover-foreground"
              }
            >
              <ArrowRightLeft
                aria-hidden
                size={15}
                className="justify-self-end"
              />
              <div className="grid gap-0.5">
                <strong className="text-sm font-semibold">망원 한강공원</strong>
                <span className="text-xs text-muted-foreground">
                  도보 · 약 40분
                </span>
              </div>
              <Button
                ref={bookmark}
                type="button"
                variant="ghost"
                size="icon-sm"
                className="pointer-events-auto absolute start-2 top-2 rounded-full"
                aria-pressed={saved}
                aria-label="코스 저장"
                onClick={() => setSaved((value) => !value)}
              >
                <Bookmark
                  aria-hidden
                  className={
                    saved
                      ? "fill-current text-[color:var(--ui-secondary-fg,var(--primary))]"
                      : undefined
                  }
                />
              </Button>
            </div>
          }
        />
      </div>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        {flipped
          ? "북마크로 코스를 저장해요."
          : "카드를 뒤집어 코스를 확인해요."}
      </p>
    </div>
  )
}
