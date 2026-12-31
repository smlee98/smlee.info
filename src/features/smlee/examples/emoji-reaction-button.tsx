"use client"

import { useState } from "react"

import { Reaction } from "@/features/smlee/components/emoji-reaction-button"

export default function Example({ sample }: { sample: string }) {
  const [reactions, setReactions] = useState([
    { emoji: "👏", count: 3, mine: false },
    { emoji: "🎉", count: 1, mine: false },
  ])
  return (
    <div className="smlee-emoji-reaction-button-story">
      <strong>첫 공연을 마쳤어요</strong>
      <p>연습 내내 어려웠던 마지막 소절까지 연주했어요.</p>
      <Reaction
        reactions={reactions}
        onToggle={(emoji) =>
          setReactions((current) =>
            current.some((r) => r.emoji === emoji)
              ? current.map((r) =>
                  r.emoji === emoji
                    ? {
                        ...r,
                        mine: !r.mine,
                        count: r.count + (r.mine ? -1 : 1),
                      }
                    : r
                )
              : [...current, { emoji, count: 1, mine: true }]
          )
        }
      />
      {sample === "emoji-picker" && (
        <small>더하기를 눌러 응원할 기호를 찾아보세요.</small>
      )}
    </div>
  )
}
