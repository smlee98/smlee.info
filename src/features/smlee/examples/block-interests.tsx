"use client"

import { useState } from "react"

import { InterestsFlow } from "@/features/smlee/blocks/block-interests"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [chosen, setChosen] = useState<string[] | null>(null)
  const topics = [
    { id: "sky", name: "천문", group: "자연" },
    { id: "walk", name: "산책", group: "자연" },
    { id: "garden", name: "작은 정원", group: "자연" },
    { id: "book", name: "독립 출판", group: "창작" },
    { id: "photo", name: "필름 사진", group: "창작" },
    { id: "clay", name: "도자기", group: "창작" },
  ]
  return chosen ? (
    <div className="smlee-stack">
      <h2 className="smlee-title">오늘의 추천</h2>
      <p>
        {chosen.length
          ? topics
              .filter((x) => chosen.includes(x.id))
              .map((x) => x.name)
              .join(", ") + " 이야기를 먼저 보여 드릴게요."
          : "최근에 올라온 글부터 볼 수 있어요."}
      </p>
      <ActionButton variant="secondary" onClick={() => setChosen(null)}>
        다시 고르기
      </ActionButton>
    </div>
  ) : (
    <InterestsFlow
      topics={topics}
      selected={[]}
      onNext={async (ids) => setChosen(ids)}
      onSkip={() => setChosen([])}
    />
  )
}
