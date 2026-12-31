"use client"

import { useState } from "react"

import { ImportDataFlow } from "@/features/smlee/blocks/block-import-data"

export default function Example() {
  const [records, setRecords] = useState<Record<string, string>[]>([])
  return (
    <div className="smlee-stack">
      <p className="smlee-muted">
        예시 파일을 선택하면 가상의 도서 대여 목록을 불러와요.
      </p>
      <ImportDataFlow
        columns={[
          { id: "title", title: "책 이름", required: true },
          { id: "returnDate", title: "반납일", required: true },
        ]}
        onRead={async () => [
          ["책 이름", "날짜"],
          ["여름 산책", "2026-06-12"],
          ["이른 아침", "2026-06-31"],
        ]}
        onImport={async (rows) => setRecords(rows)}
      />
      {records.map((r) => (
        <p key={r.title}>
          {r.title} · {r.returnDate}
        </p>
      ))}
    </div>
  )
}
