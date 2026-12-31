"use client"

import { useState } from "react"

import { AnswerComparisonFlow } from "@/features/smlee/blocks/block-answer-comparison"

export default function Example() {
  const [selected, setSelected] = useState<string[]>([])
  const [confirmed, setConfirmed] = useState("")
  const answers = [
    {
      id: "a",
      sentences: [
        "축제는 6월 15일에 시작해요.",
        "아침부터 다양한 공연이 열려요.",
      ],
    },
    {
      id: "b",
      sentences: [
        "햇살 광장으로 오세요.",
        "가까운 버스 정류장은 중앙 시장이에요.",
      ],
    },
  ]
  return (
    <div className="smlee-stack">
      <AnswerComparisonFlow
        question="축제에 언제 어디로 가면 되나요?"
        answers={answers}
        selected={selected}
        onSelect={setSelected}
        onConfirm={(ids) =>
          setConfirmed(
            ids
              .map(
                (id) =>
                  answers
                    .flatMap((a) =>
                      a.sentences.map((body, i) => ({
                        id: a.id + "-" + i,
                        body,
                      }))
                    )
                    .find((x) => x.id === id)?.body
              )
              .join(" ")
          )
        }
      />
      {confirmed && <p role="status">안내문에 반영했어요. {confirmed}</p>}
    </div>
  )
}
