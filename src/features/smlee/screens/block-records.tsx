"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { DataGrid } from "@/features/smlee/components/data-grid"
import { TextInput } from "@/features/smlee/components/input"

import "./screens.css"

const initial = [
  { id: "1", name: "모래섬", status: "발행" },
  { id: "2", name: "오름의 바람", status: "편집" },
]
export default function Records({ sample }: { sample: string }) {
  const [rows, replace] = useState(
    sample === "block-first-record" ? [] : initial
  )
  const [name, write] = useState("파란 항로")
  const [query, search] = useState("")
  const [ids, select] = useState<string[]>([])
  const [direction, flip] = useState(1)
  const filtered = rows.filter((r) => r.name.includes(query.trim()))
  return (
    <div className="smlee-stack">
      <h3 className="smlee-title">여행기 원고 {rows.length}편</h3>
      <form
        className="smlee-work-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim()) return
          const id = String(rows.length + 1)
          replace([...rows, { id, name: name.trim(), status: "초안" }])
          write("")
          search("")
          select([id])
        }}
      >
        <TextInput
          value={name}
          onChange={(e) => write(e.target.value)}

          aria-label="새 원고 제목"
          placeholder="새 원고 제목"
        />
        <ActionButton type="submit" disabled={!name.trim()}>
          원고 추가
        </ActionButton>
      </form>
      {rows.length > 0 ? (
        <>
          <TextInput
            aria-label="제목으로 찾기"

            type="search"
            placeholder="제목으로 찾기"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          {filtered.length ? (
            <DataGrid
              label="원고 관리"
              nameLabel="원고 제목"
              rows={filtered}
              selected={ids}
              onSelect={select}
              editable={["name", "status"]}
              onCommit={(id, key, value) =>
                replace(
                  rows.map((row) =>
                    row.id === id ? { ...row, [key]: value } : row
                  )
                )
              }
              onSort={(field) => {
                replace(
                  [...rows].sort(
                    (a, b) =>
                      direction *
                      a[field as keyof typeof a].localeCompare(
                        b[field as keyof typeof b],
                        "ko"
                      )
                  )
                )
                flip(-direction)
              }}
            />
          ) : (
            <ActionButton variant="secondary" onClick={() => search("")}>
              검색어 지우고 모두 보기
            </ActionButton>
          )}
        </>
      ) : (
        <p className="smlee-muted">제목을 정하면 첫 초안을 만들 수 있어요.</p>
      )}
    </div>
  )
}
