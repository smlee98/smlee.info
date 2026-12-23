"use client"

import { useState } from "react"

import { AgentProgress, type WorkStatus } from "@/components/ui/agent-progress"
import { Button } from "@/components/ui/button"

export default function Example() {
  const [status, setStatus] = useState<WorkStatus>("pending")
  return (
    <div className="w-full max-w-sm space-y-2">
      <AgentProgress
        label="다음 릴리스 준비"
        status={status}
        onCancel={() => setStatus("stopped")}
        steps={[
          { id: "one", label: "변경 사항 수집", status: "complete" },
          { id: "two", label: "릴리스 노트 작성", status },
          {
            id: "three",
            label: "검토 요청",
            status: status === "complete" ? "complete" : "pending",
          },
        ]}
      />
      <div className="flex flex-wrap justify-end gap-1">
        <Button
          size="xs"
          variant="outline"
          onClick={() => setStatus("running")}
        >
          {status === "pending" ? "작업 시작" : "재개"}
        </Button>
        <Button size="xs" variant="outline" onClick={() => setStatus("error")}>
          오류 표시
        </Button>
        <Button
          size="xs"
          variant="secondary"
          onClick={() => setStatus("complete")}
        >
          완료 표시
        </Button>
      </div>
    </div>
  )
}
