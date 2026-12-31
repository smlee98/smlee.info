"use client"

import { useEffect, useState } from "react"

import { AgentProgress } from "@/features/smlee/components/agent-progress"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example({ sample }: { sample: string }) {
  const [index, set] = useState(0),
    [phase, change] = useState<"running" | "stopped" | "review" | "done">(
      "stopped"
    )
  useEffect(() => {
    if (phase !== "running") return
    const t = setTimeout(() => {
      if (index === 2) change("review")
      else set(index + 1)
    }, 1300)
    return () => clearTimeout(t)
  }, [index, phase])
  const titles = ["자료 수집", "주제별 분류", "요약 작성"]
  return (
    <div className="smlee-stack">
      <strong>독서 기록 월간 요약</strong>
      <AgentProgress
        steps={titles.map((title, i) => ({
          id: title,
          title,
          status:
            i < index || phase === "done" || phase === "review"
              ? "done"
              : i === index && phase === "running"
                ? "running"
                : "waiting",
          summary: [
            sample === "reasoning"
              ? "완독한 7권만 포함하고 읽는 중인 2권은 제외했어요."
              : "독서 기록 7개를 읽어요.",
            "소설 4권과 역사책 3권을 나눠요.",
            "분류별 읽은 시간을 정리해요.",
          ][i],
        }))}
        phase={phase}
        onStop={() => change("stopped")}
        onRetry={() => change("running")}
        onReview={() => change("done")}
      />
      {phase === "done" && (
        <ActionButton
          variant="secondary"
          onClick={() => {
            set(0)
            change("running")
          }}
        >
          다시 만들기
        </ActionButton>
      )}
    </div>
  )
}
