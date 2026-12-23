"use client"

import { ScrollShadow } from "@/components/ui/scroll-shadow"

export default function Example() {
  return (
    <ScrollShadow
      className="h-40 w-full max-w-60 px-2"
      aria-label="최근 작업"
      role="region"
      tabIndex={0}
    >
      {[
        "설정 화면",
        "인증 흐름",
        "검색 결과",
        "프로필",
        "알림 센터",
        "캘린더",
        "자료실",
        "시작 가이드",
      ].map((v, i) => (
        <p
          key={v}
          className="flex items-center gap-3 border-b border-foreground/5 py-2.5 text-sm last:border-b-0"
        >
          <span className="text-xs text-muted-foreground tabular-nums">
            0{i + 1}
          </span>
          {v}
        </p>
      ))}
    </ScrollShadow>
  )
}
