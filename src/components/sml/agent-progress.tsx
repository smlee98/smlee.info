"use client"

import { useRef, useState } from "react"
import { ArrowRight } from "lucide-react"

import {
  AgentProgress,
  Reasoning,
  WorkDisclosure,
  type WorkStatus,
} from "@/components/ui/agent-progress"
import { Button } from "@/components/sml/button"

const activity = [
  {
    title: "요청을 받았어요.",
    detail: "요청 범위는 공개된 릴리스 노트와 변경 기록이에요.",
  },
  {
    title: "공개 문서를 찾았어요.",
    detail: "12월 배포 기록 2개와 업데이트 공지 1개를 확인했어요.",
  },
  {
    title: "검색 결과에 출처를 표시했어요.",
    detail: "각 변경 사항 아래에 관련 문서의 제목을 덧붙였어요.",
  },
]
export function WorkLog({
  initial = "work",
}: { initial?: "work" | "steps" | "summary" } = {}) {
  const [updated, setUpdated] = useState(false)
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
    <div className="grid w-full max-w-88 min-w-0 gap-3">
      <p className="text-[13px] font-medium text-muted-foreground">
        다음 배포 · 모의 작업
      </p>
      <strong className="text-lg">릴리스 노트 준비</strong>
      <WorkDisclosure label="공개 작업 단계" status="complete">
        <ol className="grid gap-2">
          {activity.map(({ title, detail }) => (
            <li key={title}>
              <details>
                <summary className="cursor-pointer py-2 text-sm">
                  {title}
                </summary>
                <p className="text-[13px]">{detail}</p>
              </details>
            </li>
          ))}
        </ol>
      </WorkDisclosure>
      <Reasoning
        label="작업 요약"
        status="complete"
        summary="공개된 파일 3개를 비교했어요. 같은 변경은 한 번만 셌어요."
      />
      {initial === "summary" && (
        <Button variant="ghost" onClick={() => setUpdated(!updated)}>
          {updated ? "변경 사항 확인 완료" : "변경 사항 다시 확인"}
        </Button>
      )}
      <AgentProgress
        foldCompleted={false}
        label="작업 진행"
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
      {(status === "stopped" || status === "running") && (
        <Button
          type="button"
          variant="link"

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
