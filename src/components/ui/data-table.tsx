"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ColumnResizeHandle } from "@/components/ui/column-resize-handle"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type Column<T> = {
  id: string
  label: string
  render: (item: T) => React.ReactNode
  compare?: (a: T, b: T) => number
  width?: number
}
type DataTableProps<T> = {
  rows: readonly T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  label: string
  selected?: string[]
  onSelectionChange?: (ids: string[]) => void
  onLoadMore?: () => void
  loading?: boolean
  empty?: React.ReactNode
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  selected = [],
  onSelectionChange,
  label,
  onLoadMore,
  loading,
  empty = "표시할 항목이 없어요.",
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ id: string; direction: 1 | -1 }>()
  const [widths, setWidths] = useState<Record<string, number>>({})
  const handle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const button = handle.current
    if (!button || !onLoadMore || loading) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore()
    })
    observer.observe(button)
    return () => observer.disconnect()
  }, [onLoadMore, loading])
  const compare = columns.find((c) => c.id === sort?.id)?.compare
  const ordered =
    sort && compare
      ? [...rows].sort((a, b) => sort.direction * compare(a, b))
      : rows
  const keys = rows.map(rowKey)
  const checked = keys.filter((k) => selected.includes(k)).length
  return (
    <div className="grid min-w-0 gap-2">
      <Table aria-label={label} aria-busy={loading} className="table-fixed">
        <TableHeader>
          <TableRow>
            {onSelectionChange && (
              <TableHead className="w-10">
                <Checkbox
                  aria-label="현재 행 전체 선택"
                  disabled={!keys.length}
                  checked={
                    checked === 0
                      ? false
                      : checked === keys.length
                        ? true
                        : "indeterminate"
                  }
                  onCheckedChange={(v) =>
                    onSelectionChange(
                      v
                        ? [...new Set([...selected, ...keys])]
                        : selected.filter((k) => !keys.includes(k))
                    )
                  }
                />
              </TableHead>
            )}
            {columns.map(({ id, label, compare, width = 108 }) => {
              const size = widths[id] ?? width
              const sorted = sort?.id === id
              const Icon = sorted
                ? sort.direction === 1
                  ? ArrowUp
                  : ArrowDown
                : ChevronsUpDown
              return (
                <TableHead
                  key={id}
                  style={{ width: size }}
                  className="relative"
                  aria-sort={
                    sorted
                      ? sort.direction === 1
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {compare ? (
                    <button
                      className="flex items-center gap-1"
                      onClick={() =>
                        setSort({
                          id,
                          direction: sorted && sort.direction === 1 ? -1 : 1,
                        })
                      }
                    >
                      {label}
                      <Icon size={13} />
                    </button>
                  ) : (
                    label
                  )}
                  <ColumnResizeHandle
                    min={Math.min(width, 84)}
                    value={size}
                    label={label + " 너비"}
                    onValueChange={(width) =>
                      setWidths((prev) => ({ ...prev, [id]: width }))
                    }
                  />
                </TableHead>
              )
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {ordered.map((item) => {
            const key = rowKey(item)
            const active = selected.includes(key)
            return (
              <TableRow key={key} data-state={active ? "selected" : undefined}>
                {onSelectionChange && (
                  <TableCell>
                    <Checkbox
                      aria-label={key + " 선택"}
                      checked={active}
                      onCheckedChange={(v) =>
                        onSelectionChange(
                          v
                            ? [...selected, key]
                            : selected.filter((k) => k !== key)
                        )
                      }
                    />
                  </TableCell>
                )}
                {columns.map((c) => (
                  <TableCell className="wrap-anywhere" key={c.id}>
                    {c.render(item)}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
          {!ordered.length && !loading && (
            <TableRow>
              <TableCell
                colSpan={columns.length + Number(!!onSelectionChange)}
                className="text-center text-muted-foreground"
              >
                {empty}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      {onLoadMore && (
        <Button
          ref={handle}
          loading={loading}
          variant="ghost"
          onClick={onLoadMore}
        >
          더 보기
        </Button>
      )}
    </div>
  )
}
