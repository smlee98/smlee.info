"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { DataGrid } from "@/components/ui/interactive-display"

const extra = Array.from({ length: 24 }, (_, i) => ({
  id: "batch-" + i,
  label: "화면 " + (i + 1),
  status: ["대기", "완료", "진행 중"][i % 3],
}))
export default function Example() {
  const [rows, setRows] = useState([
    { id: "1", label: "검색", status: "검토 중" },
    { id: "2", label: "설정", status: "완료" },
    { id: "3", label: "탭", status: "진행 중" },
    ...extra,
  ])
  return (
    <div className="w-full max-w-xl">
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
          setRows(rows.map((row) => (row.id === id ? { ...row, label } : row)))
        }
      />
    </div>
  )
}
