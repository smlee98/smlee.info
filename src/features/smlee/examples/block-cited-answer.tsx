"use client"

import { useState } from "react"

import { CitedAnswerFlow } from "@/features/smlee/blocks/block-cited-answer"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [page, setPage] = useState("")
  return (
    <div className="smlee-stack">
      <CitedAnswerFlow
        answer="공원은 오전 9시에 문을 열어요.[1] 겨울에도 같은 시간에 열리는지는 확인이 필요해요.[2]"
        citations={[
          {
            id: "1",
            title: "공원 이용 안내",
            excerpt: "정문은 매일 오전 9시부터 개방해요.",
            page: 8,
          },
          { id: "2", title: "겨울철 운영표" },
        ]}
        onOpen={setPage}
      />
      {page && (
        <aside className="smlee-stack">
          <h3>공원 이용 안내 8쪽</h3>
          <p>
            정문은 매일 오전 9시부터 개방해요. 산책로는 저녁 6시까지 이용할 수
            있어요.
          </p>
          <ActionButton variant="secondary" onClick={() => setPage("")}>
            원문 닫기
          </ActionButton>
        </aside>
      )}
    </div>
  )
}
