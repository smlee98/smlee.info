"use client"

import { useState } from "react"
import { Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { EmptyState, ItemCard } from "@/components/ui/display"

export default function Example() {
  const [filtered, setFiltered] = useState(true)
  return filtered ? (
    <EmptyState
      icon={<Search />}
      title="조건에 맞는 문서가 없어요"
      description="필터를 지우면 모든 문서를 볼 수 있어요."
      action={
        <Button size="sm" onClick={() => setFiltered(false)}>
          필터 지우기
        </Button>
      }
    />
  ) : (
    <div className="grid w-full max-w-64 gap-2">
      <p role="status" className="text-xs text-muted-foreground">
        문서 2개
      </p>
      <ItemCard title="디자인 가이드" description="팀 자료실" />
      <ItemCard title="화면 점검 목록" description="프로젝트 문서" />
      <Button variant="ghost" size="sm" onClick={() => setFiltered(true)}>
        필터 다시 적용
      </Button>
    </div>
  )
}
