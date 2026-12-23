"use client"

import { useId, useState } from "react"

import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

export default function Example() {
  const id = useId()
  const [page, setPage] = useState(1)
  const link = (value: number) => ({
    href: "#" + id,
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      setPage(Math.max(1, Math.min(4, value)))
    },
  })
  return (
    <div className="flex flex-col items-center gap-3">
      <ul id={id} className="grid w-full gap-2.5 px-2 text-sm">
        {[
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
        ]
          .slice((page - 1) * 3, page * 3)
          .map((item, i) => (
            <li key={item} className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground tabular-nums">
                {String((page - 1) * 3 + i + 1).padStart(2, "0")}
              </span>
              {item}
            </li>
          ))}
      </ul>
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              {...link(page - 1)}
              aria-disabled={page === 1}
              tabIndex={page === 1 ? -1 : 0}
            />
          </PaginationItem>
          {[1, 2, 3, 4].map((i) => (
            <PaginationItem key={i}>
              <PaginationLink {...link(i)} isActive={page === i}>
                {i}
              </PaginationLink>
            </PaginationItem>
          ))}
          <PaginationItem>
            <PaginationNext
              {...link(page + 1)}
              aria-disabled={page === 4}
              tabIndex={page === 4 ? -1 : 0}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
      <span className="text-xs text-muted-foreground" role="status">
        {page} / 4 페이지
      </span>
    </div>
  )
}
