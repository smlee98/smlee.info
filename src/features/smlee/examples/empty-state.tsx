"use client"

import { useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { EmptyState } from "@/features/smlee/components/empty-state"

export default function Example() {
  const [empty, set] = useState(true),
    heading = useRef<HTMLHeadingElement>(null)
  return (
    <div className="smlee-stack">
      <h3 ref={heading} tabIndex={-1}>
        지난주 강의 · {empty ? 0 : 8}개
      </h3>
      {empty ? (
        <EmptyState
          reason="filtered"
          title="야간 강의가 없어요"
          detail="시간 조건을 풀면 지난주 강의 8개를 볼 수 있어요."
          action="시간 조건 지우기"
          onAction={() => {
            set(false)
            heading.current?.focus()
          }}
        />
      ) : (
        <>
          <ol>
            {[
              "라디오 제작",
              "야외 스케치",
              "사진 인화",
              "얼굴 그리기",
              "한지 공예",
              "연극 읽기",
              "공간 디자인",
              "기초 연주",
            ].map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ol>
          <ActionButton variant="secondary" onClick={() => set(true)}>
            야간 강의만 보기
          </ActionButton>
        </>
      )}
    </div>
  )
}
