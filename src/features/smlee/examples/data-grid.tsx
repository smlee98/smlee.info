"use client"

import { useState } from "react"

import { DataGrid } from "@/features/smlee/components/data-grid"

export default function Example() {
  const [rows, set] = useState([
      { id: "1", name: "카메라", status: "대여 중" },
      { id: "2", name: "삼각대", status: "보관 중" },
    ]),
    [selected, select] = useState<string[]>([])
  return (
    <DataGrid
      rows={rows}
      selected={selected}
      onSelect={select}
      editable={["name", "status"]}
      onCommit={(id, key, value) =>
        set(rows.map((x) => (x.id === id ? { ...x, [key]: value } : x)))
      }
      onSort={(key) =>
        set(
          [...rows].sort((a, b) =>
            key === "name"
              ? a.name.localeCompare(b.name)
              : a.status.localeCompare(b.status)
          )
        )
      }
    />
  )
}
