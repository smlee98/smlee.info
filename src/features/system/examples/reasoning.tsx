"use client"

import { useEffect, useState } from "react"

import { Reasoning } from "@/components/ui/agent-progress"
import { Button } from "@/components/ui/button"

export default function Example() {
  const [updating, update] = useState(false)
  const [current, setCurrent] = useState(false)
  useEffect(() => {
    if (!updating) return
    const timer = setTimeout(() => {
      setCurrent(true)
      update(false)
    }, 1450)
    return () => clearTimeout(timer)
  }, [updating])
  return (
    <div className="grid w-full max-w-sm gap-2">
      <Reasoning
        label="작업 요약"
        status={updating ? "running" : "complete"}
        summary="공개된 파일 3개를 비교했어요. 같은 변경은 한 번만 셌고, 비공개 문서의 수정은 포함하지 않았어요."
      />
      <div className="grid gap-1 px-2 text-sm leading-6" role="status">
        <p className="font-medium">
          {updating
            ? "바뀐 문서를 확인하고 있어요."
            : "변경 사항을 최신 순으로 정리했어요."}
        </p>
        <p className="text-muted-foreground">
          {current
            ? "오늘 · 문서 검색에 작성자 필터를 추가했어요."
            : "어제 · 최근 문서의 정렬 기준을 바꿨어요."}
        </p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="justify-self-start"
        aria-disabled={updating}
        onClick={() => {
          if (!updating) {
            setCurrent(false)
            update(true)
          }
        }}
      >
        변경 사항 다시 확인
      </Button>
    </div>
  )
}
