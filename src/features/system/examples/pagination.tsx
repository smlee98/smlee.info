"use client"

import { useId, useState } from "react"

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

const guides = [
  "시작하기",
  "첫 화면",
  "색상 선택",
  "팀 초대",
  "프로필 편집",
  "폴더 만들기",
  "공유하기",
  "접근 권한",
  "내보내기",
  "작업 내역",
  "알림 설정",
  "도움말",
  "검색어 사용",
  "분류하기",
  "정렬 순서",
  "단축키",
  "저장과 복구",
  "보관함",
  "문서 작성",
  "사진 추가",
  "링크 공유",
  "버전 비교",
  "변경 제안",
  "검토 요청",
  "자동 저장",
  "오프라인 편집",
  "작업 기록",
  "댓글 달기",
  "멘션하기",
  "팀과 공유",
  "일정 등록",
  "기간 선택",
  "주간 요약",
  "자료 보관",
  "연결 해제",
  "문의하기",
]
const size = 3
const last = Math.ceil(guides.length / size)
function pageNumbers(current: number) {
  if (current <= 3) return [1, 2, 3, 4, 5, null, last]
  if (current >= last - 2)
    return [1, null, last - 4, last - 3, last - 2, last - 1, last]
  return [1, null, current - 1, current, current + 1, null, last]
}
export default function Example() {
  const id = useId()
  const [page, setPage] = useState(1)
  const link = (value: number) => ({
    href: "#" + id,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      setPage(Math.max(1, Math.min(last, value)))
    },
  })
  return (
    <div className="flex w-full max-w-80 flex-col items-center gap-3 tabular-nums">
      <div className="flex w-full items-center gap-2">
        <strong className="text-lg">사용 가이드</strong>
        <span className="h-1 flex-1 rounded-full bg-muted">
          <span
            className="block h-full rounded-full bg-(--ui-action,var(--primary))"
            style={{ width: (page / last) * 100 + "%" }}
          />
        </span>
      </div>
      <ul id={id} className="grid w-full gap-0 px-2 text-[15px]">
        {guides.slice((page - 1) * size, page * size).map((item, i) => (
          <li key={item} className="flex items-center gap-3 border-b py-2">
            <span className="text-xs text-muted-foreground tabular-nums">
              {String((page - 1) * size + i + 1).padStart(2, "0")}
            </span>
            {item}
          </li>
        ))}
      </ul>
      <Pagination>
        <PaginationContent className="grid w-full grid-cols-9 gap-0 [&_a]:h-11 [&_a]:w-full [&_a]:p-0 [&_a]:text-[13px] [&_a]:focus-visible:-outline-offset-2">
          <PaginationItem>
            <PaginationPrevious
              {...link(page - 1)}
              aria-disabled={page === 1}
              tabIndex={page === 1 ? -1 : 0}
            />
          </PaginationItem>
          {pageNumbers(page).map((i, index) => (
            <PaginationItem key={i ?? "gap-" + index}>
              {i === null ? (
                <PaginationEllipsis className="grid h-10 w-full place-items-center text-muted-foreground" />
              ) : (
                <PaginationLink {...link(i)} isActive={page === i}>
                  {i}
                </PaginationLink>
              )}
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              {...link(page + 1)}
              aria-disabled={page === last}
              tabIndex={page === last ? -1 : 0}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <span className="text-[13px] text-muted-foreground" role="status">
        {page} / {last} 페이지
      </span>
    </div>
  )
}
