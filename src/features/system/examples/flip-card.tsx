"use client"

import { useState } from "react"
import { ArrowRightLeft, Bookmark, MapPin } from "lucide-react"

import { FlipCard } from "@/components/ui/lab-motion"

const face =
  "grid min-h-28 content-between gap-3 rounded-2xl p-4 text-start shadow-sm"

export default function Example() {
  const [flipped, setFlipped] = useState(false)
  return (
    <div className="w-full max-w-56">
      <button
        type="button"
        className="block w-full cursor-pointer rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring"
        aria-label="여행 카드 뒤집기"
        aria-pressed={flipped}
        onClick={() => setFlipped((previous) => !previous)}
      >
        <FlipCard
          flipped={flipped}
          front={
            <span
              className={
                face +
                " bg-[color:var(--ui-action,var(--primary))] text-[color:var(--ui-action-fg,var(--primary-foreground))]"
              }
            >
              <span className="flex items-center justify-between gap-2">
                <MapPin aria-hidden size={18} />
                <ArrowRightLeft aria-hidden size={15} />
              </span>
              <span className="text-base font-semibold">주말에 한강 걷기</span>
            </span>
          }
          back={
            <span
              className={
                face +
                " border border-border bg-popover text-popover-foreground"
              }
            >
              <span className="flex items-center justify-between gap-2">
                <Bookmark aria-hidden size={18} />
                <ArrowRightLeft aria-hidden size={15} />
              </span>
              <span className="grid gap-0.5">
                <strong className="text-sm font-semibold">망원 한강공원</strong>
                <span className="text-xs text-muted-foreground">
                  도보 · 약 40분
                </span>
              </span>
            </span>
          }
        />
      </button>
      <p className="mt-3 text-center text-xs text-muted-foreground">
        카드를 뒤집어 코스를 확인해요.
      </p>
    </div>
  )
}
