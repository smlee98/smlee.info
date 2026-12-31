// Adapted from src/components/ui/table.tsx
"use client"

import React from "react"

import { ActionButton as Action } from "@/features/smlee/components/button"
import { TextInput } from "@/features/smlee/components/input"

import type { ListViewProps } from "./props"

import "./style.css"

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div data-slot="table-container">
      <div>
        <table data-slot="table" className={className} {...props} />
      </div>
    </div>
  )
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={className} {...props} />
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={className} {...props} />
}

export { Table, TableBody, TableRow, TableCell }

export function ListView({
  items,
  selected,
  onSelect,
  query,
  onQuery,
  multiple,
}: ListViewProps) {
  const results = items.filter((x) =>
    (x.name + " " + x.role).toLowerCase().includes(query.toLowerCase().trim())
  )
  return (
    <div className="smlee-list-view">
      <TextInput
        variant="plain"
        className="smlee-input"
        type="search"
        placeholder="이름이나 역할 찾기"
        aria-label="이름이나 역할 찾기"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
      />
      <span role="status">
        {results.length}명 · {selected.length}명 선택
      </span>
      {results.length > 0 && (
        <Table
          aria-label="검색 결과"
          style={{ width: "100%", borderCollapse: "collapse" }}
        >
          <TableBody>
            {results.map((x) => (
              <TableRow key={x.id}>
                <TableCell style={{ padding: 0 }}>
                  <label>
                    <strong>{x.name}</strong>
                    <span>{x.role}</span>
                    <TextInput
                      variant="plain"
                      type={multiple ? "checkbox" : "radio"}
                      checked={selected.includes(x.id)}
                      onChange={(e) =>
                        onSelect(
                          !multiple
                            ? [x.id]
                            : e.target.checked
                              ? [...selected, x.id]
                              : selected.filter((id) => id !== x.id)
                        )
                      }
                    />
                  </label>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {!results.length && (
        <Action variant="secondary" onClick={() => onQuery("")}>
          검색어 지우기
        </Action>
      )}
    </div>
  )
}
