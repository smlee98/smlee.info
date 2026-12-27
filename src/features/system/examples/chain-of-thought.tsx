"use client"

import { useEffect, useState } from "react"

import { WorkDisclosure } from "@/components/ui/agent-progress"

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
export default function Example() {
  const [opened, setOpened] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    if (!opened || ready) return
    const t = setTimeout(() => setReady(true), 980)
    return () => clearTimeout(t)
  }, [opened, ready])
  return (
    <div className="w-full max-w-sm">
      <p className="px-2 pb-1 text-sm font-medium">
        {ready
          ? "관련 자료 3개를 찾았어요."
          : opened
            ? "자료에 출처를 연결하고 있어요."
            : "이번 배포에 쓴 자료를 확인해요."}
      </p>
      <WorkDisclosure
        label="공개 작업 단계"
        status={ready ? "complete" : opened ? "running" : "pending"}
        onOpenChange={(v) => {
          if (v) setOpened(true)
        }}
      >
        <ol className="grid gap-1 p-1">
          {activity.slice(0, ready ? 3 : 2).map((item) => (
            <li key={item.title}>
              <details>
                <summary className="cursor-pointer rounded py-1.5 pe-1 text-[13px] text-foreground outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring">
                  {item.title}
                </summary>
                <p className="ps-3.5 pb-2 text-xs leading-5">{item.detail}</p>
              </details>
            </li>
          ))}
        </ol>
      </WorkDisclosure>
    </div>
  )
}
