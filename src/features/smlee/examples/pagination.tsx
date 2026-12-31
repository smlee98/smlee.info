"use client"

import { useState } from "react"

import { Pagination } from "@/features/smlee/components/pagination"

export default function Example() {
  const [page, setPage] = useState(9)
  return (
    <div className="smlee-pagination-interviews">
      <strong>동네 예술가 인터뷰</strong>
      <div aria-live="polite">
        {["작업실의 아침", "도구를 고르는 기준", "다음 작품을 기다리며"].map(
          (title, i) => (
            <p key={title}>
              {(page - 1) * 3 + i + 1}편 {title}
            </p>
          )
        )}
      </div>
      <Pagination page={page} pageCount={12} onChange={setPage} />
    </div>
  )
}
