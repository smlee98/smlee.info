"use client"

import { useRef, useState } from "react"
import { ArrowRightLeft, Bookmark, MapPin } from "lucide-react"

import { FlipCard } from "@/components/ui/lab-motion"
import { Button } from "@/components/sml/button"

const face =
  "grid size-full min-h-36 content-between gap-3 rounded-[18px] p-4 text-start"

export function RouteCard({
  initial = "flip",
  spacing = "14",
  radius = "108",
  size = "1.5",
  pattern = "light",
}: {
  spacing?: string
  radius?: string
  size?: string
  pattern?: string
  initial?: "flip" | "light" | "dots" | "haptic"
} = {}) {
  const [vibration, setVibration] = useState<boolean>()
  const [position, setPosition] = useState({ x: 50, y: 50 })
  const [flipped, setFlipped] = useState(false)
  const [saved, setSaved] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const bookmark = useRef<HTMLButtonElement>(null)
  const enterBack = useRef(false)
  return (
    <div className="w-full max-w-72">
      <div
        className="relative motion-safe:transition-transform motion-safe:duration-200 motion-reduce:transform-none! [[data-ui-motion=reduce]_&]:transform-none!"
        onPointerMove={(event) => {
          const box = event.currentTarget.getBoundingClientRect()
          setPosition({
            x: ((event.clientX - box.left) / box.width) * 100,
            y: ((event.clientY - box.top) / box.height) * 100,
          })
        }}
        onPointerLeave={() => setPosition({ x: 50, y: 50 })}
        style={{
          transform:
            initial === "light"
              ? "perspective(600px) rotateX(" +
                (50 - position.y) / 8 +
                "deg) rotateY(" +
                (position.x - 50) / 8 +
                "deg)"
              : undefined,
        }}
      >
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
              <div
                className="pointer-events-none absolute inset-0 rounded-[18px]"
                aria-hidden
                style={{
                  background:
                    initial === "dots"
                      ? "radial-gradient(circle at " +
                        position.x +
                        "% " +
                        position.y +
                        "%, transparent, var(--ui-action,var(--primary)) " +
                        radius +
                        "px),radial-gradient(currentColor " +
                        size +
                        "px,transparent " +
                        size +
                        "px) 0 0 / " +
                        spacing +
                        "px " +
                        spacing +
                        "px"
                      : "radial-gradient(circle at " +
                        position.x +
                        "% " +
                        position.y +
                        "%, rgba(255,255,255,.24),transparent 42%)",
                }}
              />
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
                size="icon-lg"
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
      {initial === "haptic" && (
        <div className="mt-3 grid gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              setVibration(
                navigator.vibrate?.(
                  pattern === "double"
                    ? [35, 65, 35]
                    : pattern === "long"
                      ? 125
                      : 35
                ) ?? false
              )
            }
          >
            진동 체험하기
          </Button>
          <span role="status" className="text-sm">
            {vibration === false
              ? "이 기기에서는 진동을 지원하지 않아요."
              : vibration
                ? "기기 설정에 따라 진동이 다를 수 있어요."
                : ""}
          </span>
        </div>
      )}
      <p className="mt-3 text-center text-sm text-muted-foreground">
        {flipped
          ? "북마크로 코스를 저장해요."
          : "카드를 뒤집어 코스를 확인해요."}
      </p>
    </div>
  )
}
