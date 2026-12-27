"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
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

// Expand the hit area into cell padding, not into the adjacent sort target.
const selectionTarget =
  "relative after:absolute after:-inset-x-2 after:-inset-y-1.5"

type Column<T> = {
  id: string
  label: string
  render: (item: T) => React.ReactNode
  compare?: (a: T, b: T) => number
  width?: number
  align?: "start" | "end"
}
type DataTableProps<T> = {
  rows: readonly T[]
  page?: { offset: number; limit: number }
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
  page,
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
  const visible = page
    ? ordered.slice(page.offset, page.offset + page.limit)
    : ordered
  const keys = visible.map(rowKey)
  const checked = keys.filter((k) => selected.includes(k)).length
  return (
    <div className="@container/table grid min-w-0 gap-2">
      <Table aria-label={label} aria-busy={loading} className="table-fixed">
        <TableHeader>
          <TableRow>
            {onSelectionChange && (
              <TableHead className="w-8 @max-[18.25rem]/table:px-2">
                <Checkbox
                  className={selectionTarget}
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
            {columns.map(({ id, label, compare, width = 108, align }) => {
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
                  scope="col"
                  className={cn(
                    "relative pe-4 text-start @max-[18.25rem]/table:ps-1",
                    align === "end" && "text-end"
                  )}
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
                      type="button"
                      className={cn(
                        "flex min-h-7 w-full items-center gap-1 rounded-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring @max-[18.25rem]/table:gap-0.5",
                        align === "end" && "flex-row-reverse"
                      )}
                      onClick={() =>
                        setSort({
                          id,
                          direction: sorted && sort.direction === 1 ? -1 : 1,
                        })
                      }
                    >
                      {label}
                      <Icon
                        size={13}
                        className="@max-[18.25rem]/table:size-3"
                      />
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
          {visible.map((item) => {
            const key = rowKey(item)
            const active = selected.includes(key)
            return (
              <TableRow key={key} data-state={active ? "selected" : undefined}>
                {onSelectionChange && (
                  <TableCell className="@max-[18.25rem]/table:px-2">
                    <Checkbox
                      className={selectionTarget}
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
                  <TableCell
                    className={cn(
                      "wrap-anywhere @max-[18.25rem]/table:px-1.5 @max-[18.25rem]/table:text-[13px]",
                      c.align === "end" && "text-end tabular-nums"
                    )}
                    key={c.id}
                  >
                    {c.render(item)}
                  </TableCell>
                ))}
              </TableRow>
            )
          })}
          {!visible.length && !loading && (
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
