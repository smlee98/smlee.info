"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { DataGrid } from "@/components/ui/interactive-display"

const names = [
  "결제 내역",
  "고객 문의",
  "공지 작성",
  "권한 설정",
  "기기 연결",
  "내 정보",
  "댓글 알림",
  "로그인",
  "메일 인증",
  "문서 공유",
  "배송 조회",
  "비밀번호",
  "사진 첨부",
  "상품 검색",
  "설문 참여",
  "소셜 가입",
  "신고 접수",
  "알림 설정",
  "예약 변경",
  "오늘의 일정",
  "이용 약관",
  "장바구니",
  "주소 입력",
  "주문 취소",
  "초대 링크",
  "쿠폰 등록",
  "회원 탈퇴",
]
const tasks = names.map((label, index) => ({
  id: String(index),
  label,
  status: ["검토 중", "완료", "진행 중"][index % 3],
}))

export default function Example() {
  const [rows, setRows] = useState(tasks)
  const done = rows.filter((row) => row.status === "완료").length
  return (
    <div className="grid w-full max-w-xl gap-3 [&_[role=gridcell]]:focus-within:bg-muted [&_header>span]:sr-only">
      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 px-1">
        <strong className="text-lg font-semibold tracking-tight">
          출시 전 점검
        </strong>
        <span className="text-[13px] font-medium text-muted-foreground tabular-nums">
          전체 {rows.length}개 · 남은 항목 {rows.length - done}개
        </span>
      </div>
      <div className="grid gap-1 rounded-xl bg-muted/60 px-3 py-2 text-sm">
        <span>방향키로 이동하고 Enter로 이름을 수정해요.</span>
        <span className="text-[13px] text-muted-foreground">
          Enter로 저장하고 Esc로 취소해요.
        </span>
      </div>
      <DataGrid
        pageSize={3}
        rows={rows.map((row) => ({
          ...row,
          sortStatus: row.status,
          status: (
            <Badge
              variant={
                row.status === "완료"
                  ? "success"
                  : row.status === "검토 중"
                    ? "secondary"
                    : "info"
              }
            >
              {row.status}
            </Badge>
          ),
        }))}
        onEdit={(id, label) =>
          setRows((current) =>
            current.map((row) => (row.id === id ? { ...row, label } : row))
          )
        }
      />
    </div>
  )
}
