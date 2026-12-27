"use client"

import { useRef, useState } from "react"
import { ArrowRight } from "lucide-react"

import { AgentProgress, type WorkStatus } from "@/components/ui/agent-progress"
import { Button } from "@/components/ui/button"

export default function Example() {
  const [status, setStatus] = useState<WorkStatus>("pending")
  const [draft, setDraft] = useState(false)
  const next = useRef<HTMLButtonElement>(null)
  const description =
    status === "pending"
      ? "다음은 릴리스 노트 초안 작성이에요."
      : status === "stopped"
        ? "이어서 작업할 수 있어요."
        : status === "error"
          ? "저장하지 못했어요. 다시 시도해 주세요."
          : status === "complete"
            ? "릴리스 노트가 검토 대기 중이에요."
            : draft
              ? "초안을 만들었어요. 검토를 요청해 보세요."
              : "변경 사항을 바탕으로 초안을 정리해요."
  const action =
    status === "pending"
      ? "작업 시작"
      : status === "stopped"
        ? "이어서 작업"
        : status === "error"
          ? "다시 시도"
          : status === "complete"
            ? "처음부터"
            : draft
              ? "검토 요청"
              : "초안 작성 완료"

  return (
    <div className="w-full max-w-88 min-w-0">
      <p className="text-xs font-medium text-muted-foreground">
        다음 배포 · 모의 작업
      </p>
      <AgentProgress
        foldCompleted
        label="릴리스 노트 준비"
        status={status}
        onCancel={() => {
          setStatus("stopped")
          next.current?.focus({ preventScroll: true })
        }}
        steps={[
          { id: "one", label: "변경 사항 수집", status: "complete" },
          {
            id: "two",
            label: "릴리스 노트 작성",
            status: draft ? "complete" : status,
          },
          {
            id: "three",
            label: "검토 요청",
            status: draft ? status : "pending",
          },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-3">
        <p className="text-xs leading-5 text-muted-foreground">{description}</p>
        <Button
          ref={next}
          type="button"
          className="ms-auto"
          size="sm"
          variant="secondary"
          onClick={() => {
            if (status === "complete") {
              setDraft(false)
              setStatus("pending")
            } else if (status !== "running") {
              setStatus("running")
            } else if (!draft) {
              setDraft(true)
            } else {
              setStatus("complete")
            }
          }}
        >
          {action}
          <ArrowRight aria-hidden />
        </Button>
      </div>
      {status === "stopped" && (
        <Button
          type="button"
          variant="link"
          size="xs"
          className="mt-1 px-0 text-muted-foreground"
          onClick={() => {
            setStatus("error")
            next.current?.focus({ preventScroll: true })
          }}
        >
          오류 표시
        </Button>
      )}
    </div>
  )
}
