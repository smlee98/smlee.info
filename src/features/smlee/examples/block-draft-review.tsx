"use client"

import { useState } from "react"

import { DraftReviewFlow } from "@/features/smlee/blocks/block-draft-review"

export default function Example() {
  const text = "전시는 다음 주에 동네 책방에서 열려요."
  const [history, setHistory] = useState<string[]>([])
  const changes = [
    {
      id: "date",
      start: text.indexOf("다음 주"),
      end: text.indexOf("다음 주") + 4,
      replacement: "6월 15일",
      revision: "a",
    },
    {
      id: "place",
      start: text.indexOf("동네 책방"),
      end: text.indexOf("동네 책방") + 5,
      replacement: "솔빛 서점",
      revision: "a",
    },
  ]
  return (
    <div className="smlee-stack">
      <DraftReviewFlow
        text={text}
        revision="a"
        changes={changes}
        onReview={(id, accept) =>
          setHistory((prev) => [...prev, id + (accept ? " 적용" : " 거절")])
        }
        onUndo={() => setHistory((prev) => prev.slice(0, -1))}
      />
      <p className="smlee-caption">검토한 제안 {history.length}개</p>
    </div>
  )
}
