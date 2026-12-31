"use client"

import { useState } from "react"

import { ExecutionFlow } from "@/features/smlee/blocks/block-execution"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example({ sample }: { sample: string }) {
  const [failed, setFailed] = useState(false)
  const [sent, setSent] = useState<string[]>([])
  const [request, setRequest] = useState(1)
  const id = "note-" + request
  const historyOnly = sample === "block-tool-history"
  return (
    <div className="smlee-stack">
      {historyOnly && (
        <p className="smlee-muted">
          실행 기록에서 전달이 끝난 항목과 다시 시도할 수 있는 항목을 구분해
          보세요.
        </p>
      )}
      <ExecutionFlow
        key={id}
        request={{
          id,
          title: historyOnly
            ? "다음 공유 요청"
            : sample === "approval-card"
              ? "발송 범위 확인"
              : "회의 요약 공유",
          preview: "다음 모임에서는 전시 사진 3장을 고르기로 했어요.",
          scopes: ["전체 모임", "발표자 2명"],
        }}
        history={[
          ...(historyOnly
            ? [
                {
                  id: "archive",
                  summary: "회의 자료 정리 · 완료",
                  retryable: false,
                },
              ]
            : []),
          { id: "draft", summary: "지난주 초안 · 전달 실패", retryable: true },
          { id: "old", summary: "회의 날짜 변경 · 전송됨", retryable: false },
        ]}
        onStatus={async (key) =>
          key === "draft"
            ? "재시도할 수 있어요."
            : key === "old" || key === "archive" || sent.includes(key)
              ? "완료"
              : "미발송"
        }
        onApprove={async (key) => {
          if (!failed) {
            setFailed(true)
            throw Error()
          }
          setSent((prev) => (prev.includes(key) ? prev : [...prev, key]))
        }}
        onSkip={() => {}}
      />
      <p className="smlee-caption">전달된 요약 {sent.length}건</p>
      <ActionButton
        variant="secondary"
        onClick={() => {
          setRequest((r) => r + 1)
          setFailed(false)
        }}
      >
        새 요청 열기
      </ActionButton>
    </div>
  )
}
