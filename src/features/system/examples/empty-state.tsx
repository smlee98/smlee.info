"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { FilePlus, Search } from "lucide-react"

import { ItemCard } from "@/components/ui/display"
import { Button } from "@/components/sml/button"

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
  const search = useRef<HTMLInputElement>(null)
  const restore = useRef(false)
  useLayoutEffect(() => {
    if (restore.current) {
      restore.current = false
      ;(action.current ?? search.current)?.focus({ preventScroll: true })
    }
  }, [filtered])
  function filter(value: boolean) {
    restore.current = true
    setFiltered(value)
  }
  const [query, setQuery] = useState("회의록")
  const matches = documents.filter(
    (doc) => !filtered || doc.title.includes(query)
  )
  return (
    <div className="grid w-full max-w-80 gap-4">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-lg">내 문서</strong>
        {documents.length > 0 && (
          <Button
            variant="ghost"
            onClick={() => {
              setDocuments([])
              setFiltered(false)
            }}
          >
            비우기
          </Button>
        )}
      </div>
      {documents.length > 0 && (
        <label className="flex min-h-11 items-center gap-2 rounded-xl bg-muted px-3">
          <Search aria-hidden className="size-4" />
          <input
            ref={search}
            aria-label="문서 검색"
            className="min-w-0 flex-1 bg-transparent text-sm"
            placeholder="문서 검색"
            value={filtered ? query : ""}
            onChange={(e) => {
              setQuery(e.target.value)
              setFiltered(!!e.target.value)
            }}
          />
        </label>
      )}
      <div className="grid gap-2">
        {matches.length ? (
          matches.map((doc) => <ItemCard key={doc.title} {...doc} />)
        ) : (
          <div className="grid justify-items-start gap-2 py-3">
            <p role="status" className="text-base font-semibold">
              {documents.length
                ? "조건에 맞는 문서가 없어요"
                : "아직 문서가 없어요"}
            </p>
            <Button
              ref={action}
              onClick={() => {
                if (!documents.length)
                  setDocuments([
                    { title: "제목 없는 문서", description: "내 문서" },
                  ])
                filter(false)
              }}
            >
              {documents.length ? (
                "필터 지우기"
              ) : (
                <>
                  <FilePlus />
                  문서 만들기
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
