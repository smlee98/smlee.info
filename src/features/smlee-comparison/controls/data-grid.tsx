"use client"

import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from "react"
import { Pencil } from "lucide-react"

import { Badge } from "./badge"
import { Checkbox } from "./checkbox"
import styles from "./data-grid.module.css"
import { Empty, EmptyHeader, EmptyTitle } from "./empty-state"
import { Input } from "./input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./table"

export type GridRow = { id: string; name: string; status: string }
type Column = "selection" | "name" | "status"
type Cell = { id: string | null; column: Column }
type Sort = { column: "name" | "status"; direction: "ascending" | "descending" }

type DataGridProps = {
  label: string
  rows: GridRow[]
  onCommit: (id: string, name: string) => void
  selectable?: boolean
  editable?: boolean
  nameLabel?: string
  statusLabel?: string
  statusTone?: (status: string) => ComponentProps<typeof Badge>["tone"]
}

function reveal(cell: HTMLTableCellElement) {
  const viewport = cell.closest<HTMLElement>('[data-slot="table-container"]')
  if (!viewport) return
  if (cell.cellIndex === 0) {
    viewport.scrollLeft = 0
    return
  }
  const area = viewport.getBoundingClientRect()
  const bounds = cell.getBoundingClientRect()
  const frozen =
    cell.parentElement?.firstElementChild?.getBoundingClientRect().width ?? 0
  const left = bounds.left - area.left - frozen
  const right = bounds.right - area.right
  if (left < 0) viewport.scrollLeft += left
  else if (right > 0) viewport.scrollLeft += right
}

function navigate(event: KeyboardEvent<HTMLTableElement>) {
  if (event.nativeEvent.isComposing || event.target instanceof HTMLInputElement)
    return
  const cell = (event.target as HTMLElement).closest<HTMLTableCellElement>(
    "th,td"
  )
  if (!cell) return
  const row = cell.parentElement as HTMLTableRowElement
  const grid = event.currentTarget
  let y = row.rowIndex
  let x = cell.cellIndex
  switch (event.key) {
    case "ArrowUp":
      y--
      break
    case "ArrowDown":
      y++
      break
    case "ArrowLeft":
      x--
      break
    case "ArrowRight":
      x++
      break
    case "Home":
      x = 0
      if (event.ctrlKey) y = 0
      break
    case "End":
      x = row.cells.length - 1
      if (event.ctrlKey) y = grid.rows.length - 1
      break
    default:
      return
  }
  event.preventDefault()
  const next = grid.rows[y]?.cells[x]
  if (next) (next.querySelector("button") ?? next).focus()
}

export function DataGrid({
  label,
  rows,
  onCommit,
  selectable = false,
  editable = true,
  nameLabel = "이름",
  statusLabel = "상태",
  statusTone,
}: DataGridProps) {
  const errorId = useId()
  const table = useRef<HTMLTableElement>(null)
  const restore = useRef(false)
  const [selected, setSelected] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>()
  const [active, setActive] = useState<Cell>({
    id: rows[0]?.id ?? null,
    column: "name",
  })
  const [draft, setDraft] = useState<string>()
  const [error, setError] = useState(false)
  const editing = draft !== undefined
  const order = sort
    ? [...rows].sort(
        (a, b) =>
          a[sort.column].localeCompare(b[sort.column], "ko") *
          (sort.direction === "ascending" ? 1 : -1)
      )
    : rows
  const checked = rows.filter((row) => selected.includes(row.id)).length
  const current =
    active.id !== null && !rows.some((row) => row.id === active.id)
      ? { id: rows[0]?.id ?? null, column: "name" }
      : active

  useLayoutEffect(() => {
    if (!editing && !restore.current) return
    const cell = table.current?.querySelector<HTMLTableCellElement>(
      '[data-active="true"]'
    )
    if (!cell) return
    const target = cell.querySelector("input") ?? cell
    target.focus({ preventScroll: true })
    if (target instanceof HTMLInputElement) target.select()
    reveal(cell)
    restore.current = false
  }, [editing])

  function close() {
    setError(false)
    setDraft(undefined)
  }

  function cellProps(id: string | null, column: Column) {
    const focused = current.id === id && current.column === column
    return {
      "data-row-id": id ?? undefined,
      "data-column": column,
      "data-active": focused || undefined,
      onFocus: (event: React.FocusEvent<HTMLTableCellElement>) => {
        setActive({ id, column })
        if (event.target.matches(":focus-visible")) reveal(event.currentTarget)
      },
      onClick: (event: React.MouseEvent<HTMLTableCellElement>) => {
        reveal(event.currentTarget)
      },
      tabIndex: focused ? 0 : -1,
    }
  }

  function header(column: Sort["column"], title: string) {
    const { tabIndex, ...props } = cellProps(null, column)
    return (
      <TableHead
        {...props}
        sortTabIndex={tabIndex}
        aria-sort={sort?.column === column ? sort.direction : "none"}
        onSort={() =>
          setSort({
            column,
            direction:
              sort?.column === column && sort.direction === "ascending"
                ? "descending"
                : "ascending",
          })
        }
      >
        {title}
      </TableHead>
    )
  }

  function selection(row?: GridRow) {
    const { tabIndex, ...props } = cellProps(row?.id ?? null, "selection")
    const checkbox = row ? (
      <Checkbox
        aria-label={row.name + " 선택"}
        tabIndex={tabIndex}
        checked={selected.includes(row.id)}
        onCheckedChange={(value) =>
          setSelected((ids) =>
            value ? [...ids, row.id] : ids.filter((id) => id !== row.id)
          )
        }
      />
    ) : (
      <Checkbox
        aria-label="전체 선택"
        tabIndex={tabIndex}
        checked={
          checked === rows.length ? true : checked ? "indeterminate" : false
        }
        onCheckedChange={(value) =>
          setSelected(value ? rows.map((row) => row.id) : [])
        }
      />
    )
    return row ? (
      <TableCell {...props} role="gridcell">
        {checkbox}
      </TableCell>
    ) : (
      <TableHead {...props}>{checkbox}</TableHead>
    )
  }
  function nameCell(row: GridRow) {
    const props = cellProps(row.id, "name")
    const isEditing = editing && props["data-active"]
    function start() {
      if (editable) setDraft(row.name)
    }
    return (
      <TableCell
        {...props}
        role="gridcell"
        aria-readonly={!editable}
        tabIndex={isEditing ? undefined : props.tabIndex}
        data-editing={isEditing || undefined}
        onClick={(event) => {
          if (isEditing) return
          event.currentTarget.focus()
          reveal(event.currentTarget)
          start()
        }}
        onKeyDown={(event) => {
          if (isEditing || !editable || event.nativeEvent.isComposing) return
          if (event.key === "Enter" || event.key === "F2") {
            event.preventDefault()
            start()
          }
        }}
      >
        {isEditing ? (
          <>
            <Input
              className={styles.input}
              aria-label={nameLabel + " 수정"}
              value={draft}
              aria-invalid={error}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => {
                setDraft(event.target.value)
                setError(false)
              }}
              onBlur={close}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing || event.keyCode === 229)
                  return
                if (event.key !== "Enter" && event.key !== "Escape") return
                event.preventDefault()
                if (event.key === "Enter") {
                  const value = draft.trim()
                  if (!value) {
                    setError(true)
                    return
                  }
                  if (value !== row.name) onCommit(row.id, value)
                }
                restore.current = true
                close()
              }}
            />
            {error && (
              <span className={styles.error} id={errorId} role="alert">
                {nameLabel}에 값을 입력해 주세요.
              </span>
            )}
          </>
        ) : (
          <span className={styles.name}>
            {row.name}
            {editable && <Pencil size={15} aria-hidden />}
          </span>
        )}
      </TableCell>
    )
  }

  if (!rows.length)
    return (
      <Empty role="status">
        <EmptyHeader>
          <EmptyTitle>표시할 항목이 없어요</EmptyTitle>
        </EmptyHeader>
      </Empty>
    )

  return (
    <div data-slot="data-grid" className={styles.grid}>
      <Table
        ref={table}
        role="grid"
        aria-label={label}
        aria-multiselectable={selectable || undefined}
        containerClassName={styles.viewport}
        className={styles.table}
        onKeyDown={navigate}
      >
        <TableHeader>
          <TableRow>
            {selectable && selection()}
            {header("name", nameLabel)}
            {header("status", statusLabel)}
          </TableRow>
        </TableHeader>
        <TableBody>
          {order.map((row) => {
            const selectedRow = selected.includes(row.id)
            return (
              <TableRow
                key={row.id}
                aria-selected={selectable ? selectedRow : undefined}
                data-state={selectedRow ? "selected" : undefined}
              >
                {selectable && selection(row)}
                {nameCell(row)}
                <TableCell
                  {...cellProps(row.id, "status")}
                  role="gridcell"
                  aria-readonly="true"
                  onClick={(event) => {
                    event.currentTarget.focus()
                    reveal(event.currentTarget)
                  }}
                >
                  <Badge tone={statusTone?.(row.status)}>{row.status}</Badge>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
