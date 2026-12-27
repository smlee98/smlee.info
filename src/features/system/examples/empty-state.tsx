"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { FilePlus, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { EmptyState, ItemCard } from "@/components/ui/display"

const docs = [
  { title: "디자인 가이드", description: "팀 자료실" },
  { title: "화면 점검 목록", description: "프로젝트 문서" },
]
export default function Example({
  initialDocuments = docs,
}: { initialDocuments?: typeof docs } = {}) {
  const [documents, setDocuments] = useState(initialDocuments)
  const [filtered, setFiltered] = useState(true)
  const action = useRef<HTMLButtonElement>(null)
  const restore = useRef(false)
  useLayoutEffect(() => {
    if (restore.current) {
      restore.current = false
      action.current?.focus({ preventScroll: true })
    }
  }, [filtered])
  function filter(value: boolean) {
    restore.current = true
    setFiltered(value)
  }
  if (!documents.length)
    return (
      <EmptyState
        icon={<FilePlus />}
        title="아직 문서가 없어요"
        description="첫 문서를 만들어 시작해 보세요."
        action={
          <Button
            size="sm"
            onClick={() => {
              setDocuments([
                { title: "제목 없는 문서", description: "내 문서" },
              ])
              filter(false)
            }}
          >
            문서 만들기
          </Button>
        }
      />
    )
  return filtered ? (
    <EmptyState
      icon={<Search />}
      title="조건에 맞는 문서가 없어요"
      description="필터를 지우면 모든 문서를 볼 수 있어요."
      action={
        <Button ref={action} size="sm" onClick={() => filter(false)}>
          필터 지우기
        </Button>
      }
    />
  ) : (
    <div className="grid w-full max-w-64 gap-2">
      <p role="status" className="text-xs text-muted-foreground">
        문서 {documents.length}개
      </p>
      {documents.map((doc) => (
        <ItemCard key={doc.title} {...doc} />
      ))}
      <Button
        ref={action}
        variant="ghost"
        size="sm"
        onClick={() => filter(true)}
      >
        필터 다시 적용
      </Button>
    </div>
  )
}
