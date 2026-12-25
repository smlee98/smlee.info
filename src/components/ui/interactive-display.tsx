"use client"

import { useId, useMemo, useState, type ReactNode } from "react"
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  File,
  Folders,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { ColumnResizeHandle } from "@/components/ui/column-resize-handle"
import { Input } from "@/components/ui/input"

export type FileNode = { id: string; name: string; children?: FileNode[] }
export function FileTree({
  nodes,
  value,
  onValueChange,
}: {
  nodes: FileNode[]
  value?: string
  onValueChange: (id: string) => void
}) {
  const [expanded, setExpanded] = useState(new Set<string>())
  const [focus, setFocus] = useState(nodes[0]?.id)
  const id = useId()
  type Flat = { node: FileNode; depth: number; parent?: string }
  function flatten(items: FileNode[], depth = 1, parent?: string): Flat[] {
    return items.flatMap((node) => [
      { node, depth, parent },
      ...(expanded.has(node.id) && node.children
        ? flatten(node.children, depth + 1, node.id)
        : []),
    ])
  }
  const rows = flatten(nodes)
  const toggle = (key: string) =>
    setExpanded((old) => {
      const updated = new Set(old)
      if (updated.has(key)) updated.delete(key)
      else updated.add(key)
      return updated
    })
  const move = (key?: string) => {
    if (key) {
      setFocus(key)
      document.getElementById(id + key)?.focus()
    }
  }
  return (
    <div
      role="tree"
      aria-label="파일"
      className="rounded-2xl border bg-popover p-1.5"
    >
      {rows.map(({ node, depth, parent }, index) => (
        <div
          role="treeitem"
          tabIndex={(focus ?? rows[0]?.node.id) === node.id ? 0 : -1}
          aria-selected={value === node.id}
          key={node.id}
          id={id + node.id}
          aria-expanded={node.children ? expanded.has(node.id) : undefined}
          aria-level={depth}
          style={{ paddingInlineStart: 8 + (depth - 1) * 18 }}
          className={cn(
            "flex cursor-pointer items-center gap-2 rounded-xl py-2 pr-2 text-sm transition-colors duration-150 select-none hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-ring aria-selected:bg-muted motion-reduce:transition-none",
            depth > 1 &&
              "motion-safe:animate-in motion-safe:duration-[220ms] motion-safe:fade-in motion-safe:slide-in-from-top-1"
          )}
          onClick={() => {
            setFocus(node.id)
            onValueChange(node.id)
            if (node.children) toggle(node.id)
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") move(rows[index + 1]?.node.id)
            else if (event.key === "ArrowUp") move(rows[index - 1]?.node.id)
            else if (event.key === "Home") move(rows[0]?.node.id)
            else if (event.key === "End") move(rows.at(-1)?.node.id)
            else if (event.key === "ArrowRight" && node.children) {
              if (expanded.has(node.id)) move(node.children[0]?.id)
              else toggle(node.id)
            } else if (event.key === "ArrowLeft") {
              if (expanded.has(node.id)) toggle(node.id)
              else move(parent)
            } else if (event.key === "Enter" || event.key === " ") {
              onValueChange(node.id)
              if (node.children) toggle(node.id)
            } else return
            event.preventDefault()
          }}
        >
          {node.children ? (
            <ChevronRight
              aria-hidden
              size={14}
              className={cn(
                "transition-transform duration-150 motion-reduce:transition-none",
                expanded.has(node.id) && "rotate-90"
              )}
            />
          ) : (
            <File size={14} />
          )}
          {node.children && <Folders size={14} />}
          <span className="min-w-0 truncate">{node.name}</span>
        </div>
      ))}
    </div>
  )
}
export type KanbanTask = {
  id: string
  label: string
  lane: string
  detail?: string
  tag?: string
}
export function Kanban({
  tasks,
  lanes,
  onChange,
  onReorder,
  onMove,
}: {
  tasks: KanbanTask[]
  lanes: { id: string; label: string }[]
  onChange: (task: KanbanTask) => void
  onReorder?: (taskId: string, beforeId: string) => void
  onMove?: (task: KanbanTask, beforeId?: string) => void
}) {
  const boardId = useId()
  const [drag, setDrag] = useState<string>()
  const [target, setTarget] = useState<string>()
  const [announcement, setAnnouncement] = useState("")
  const end = () => {
    setDrag(undefined)
    setTarget(undefined)
  }
  function move(
    task: KanbanTask,
    lane: string,
    before?: string,
    returnFocus = false
  ) {
    if (before === task.id) {
      end()
      return
    }
    if (onMove) onMove({ ...task, lane }, before)
    else if (before && lane === task.lane && onReorder)
      onReorder(task.id, before)
    else if (lane !== task.lane) onChange({ ...task, lane })
    setAnnouncement(
      task.label +
        " · " +
        (lanes.find((item) => item.id === lane)?.label ?? "") +
        " 이동"
    )
    if (returnFocus)
      requestAnimationFrame(() =>
        document.getElementById(boardId + task.id)?.focus()
      )
    end()
  }
  return (
    <div
      role="group"
      aria-label="작업 보드"
      className="@container grid snap-x auto-cols-[minmax(8.75rem,1fr)] grid-flow-col gap-2 overflow-x-auto overscroll-x-contain p-0.5"
    >
      <span className="sr-only" role="status">
        {announcement}
      </span>
      {lanes.map((lane, index) => (
        <section
          key={lane.id}
          className="min-w-0 snap-start"
          onDragOver={(e) => {
            if (drag) {
              e.preventDefault()
              setTarget("lane:" + lane.id)
            }
          }}
          onDragLeave={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget as Node | null)
            )
              setTarget(undefined)
          }}
          onDrop={(e) => {
            e.preventDefault()
            const item = tasks.find((task) => task.id === drag)
            if (item) move(item, lane.id)
            else end()
          }}
        >
          <h3 className="flex items-center justify-between gap-1 px-1 py-2 text-xs font-semibold">
            {lane.label}
            <span
              aria-hidden
              className="rounded-full bg-muted px-1.5 text-[10px] text-muted-foreground tabular-nums"
            >
              {tasks.filter((task) => task.lane === lane.id).length}
            </span>
          </h3>
          <ul
            className={cn(
              "grid min-h-24 auto-rows-min gap-1.5 rounded-[20px] bg-foreground/[0.035] p-1.5 ring-1 ring-transparent ring-inset",
              target === "lane:" + lane.id && "bg-blue-500/8 ring-blue-500/45"
            )}
          >
            {tasks
              .filter((task) => task.lane === lane.id)
              .map((task, taskIndex, currentLane) => (
                <li
                  key={task.id}
                  id={boardId + task.id}
                  tabIndex={-1}
                  className={cn(
                    "relative rounded-xl bg-popover p-2 text-xs break-words shadow-xs ring-1 ring-foreground/5 focus-visible:outline-2 focus-visible:outline-ring @lg:p-3 @lg:text-sm",
                    drag === task.id && "opacity-50",
                    target === "task:" + task.id &&
                      "before:absolute before:inset-x-1 before:-top-1 before:h-0.5 before:rounded-full before:bg-[var(--ui-action,var(--primary))]"
                  )}
                  draggable
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move"
                    event.dataTransfer.setData("text/plain", task.id)
                    setDrag(task.id)
                  }}
                  onDragEnd={end}
                  onDragOver={(event) => {
                    const origin = tasks.find((item) => item.id === drag)
                    if (
                      !origin ||
                      origin.id === task.id ||
                      !(onMove || (onReorder && origin.lane === lane.id))
                    )
                      return
                    event.preventDefault()
                    event.stopPropagation()
                    setTarget("task:" + task.id)
                  }}
                  onDrop={(event) => {
                    const moving = tasks.find((item) => item.id === drag)
                    if (
                      !moving ||
                      moving.id === task.id ||
                      !(onMove || (onReorder && moving.lane === lane.id))
                    )
                      return
                    event.preventDefault()
                    event.stopPropagation()
                    move(moving, lane.id, task.id)
                  }}
                >
                  <span className="font-medium">{task.label}</span>
                  {task.detail && (
                    <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                      {task.detail}
                    </p>
                  )}
                  {task.tag && (
                    <span
                      className={cn(
                        "mt-1.5 inline-flex rounded-md px-1.5 py-0.5 text-[10px] font-medium @lg:text-xs",
                        [
                          "bg-sky-500/10 text-sky-800 dark:text-sky-300",
                          "bg-violet-500/10 text-violet-800 dark:text-violet-300",
                          "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
                        ][index % 3]
                      )}
                    >
                      {task.tag}
                    </span>
                  )}
                  <div className="flex flex-wrap justify-end">
                    {(onReorder || onMove) && taskIndex > 0 && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label={task.label + " 위로 이동"}
                        onClick={() =>
                          move(
                            task,
                            lane.id,
                            currentLane[taskIndex - 1].id,
                            true
                          )
                        }
                      >
                        <ArrowUp />
                      </Button>
                    )}
                    {(onReorder || onMove) &&
                      taskIndex < currentLane.length - 1 && (
                        <Button
                          size="icon-xs"
                          variant="ghost"
                          aria-label={task.label + " 아래로 이동"}
                          onClick={() =>
                            move(currentLane[taskIndex + 1], lane.id, task.id)
                          }
                        >
                          <ArrowDown />
                        </Button>
                      )}
                    {index > 0 && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label={task.label + " 이전 열"}
                        onClick={() =>
                          move(task, lanes[index - 1].id, undefined, true)
                        }
                      >
                        <ChevronRight className="rotate-180 rtl:rotate-0" />
                      </Button>
                    )}
                    {index < lanes.length - 1 && (
                      <Button
                        size="icon-xs"
                        variant="ghost"
                        aria-label={task.label + " 다음 열"}
                        onClick={() =>
                          move(task, lanes[index + 1].id, undefined, true)
                        }
                      >
                        <ArrowRight />
                      </Button>
                    )}
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export type GridRow = {
  id: string
  label: string
  status: ReactNode
  sortStatus?: string
}
type GridSort = { key: "label" | "status"; direction: "asc" | "desc" }
const gridCollator = new Intl.Collator("ko", { numeric: true })

export function sortGridRows(rows: GridRow[], order: GridSort[]) {
  const getKey = (row: GridRow, key: GridSort["key"]) =>
    key === "label"
      ? row.label
      : (row.sortStatus ?? (typeof row.status === "string" ? row.status : ""))
  return [...rows].sort((a, b) => {
    for (const { key, direction } of order) {
      const result = gridCollator.compare(getKey(a, key), getKey(b, key))
      if (result) return direction === "asc" ? result : -result
    }
    return 0
  })
}
export function DataGrid({
  rows,
  onEdit,
  pageSize = 8,
}: {
  rows: GridRow[]
  onEdit: (id: string, label: string) => void
  pageSize?: number
}) {
  const [order, setOrder] = useState<GridSort[]>([
    { key: "label", direction: "asc" },
  ])
  const [multi, setMulti] = useState(false)
  const [page, setPage] = useState(0)
  const [width, setWidth] = useState(112)
  const [cursor, setCursor] = useState("sort")
  const gridId = useId()
  const controlId = (row: string, col: number) => `${gridId}-${row}-${col}`
  const [selected, setSelected] = useState(new Set<string>())
  const [editing, setEditing] = useState<{ id: string; label: string }>()
  const sorted = useMemo(() => sortGridRows(rows, order), [rows, order])
  const size = Number.isFinite(pageSize)
    ? Math.min(200, Math.max(1, Math.floor(pageSize)))
    : 8
  const pageCount = Math.max(1, Math.ceil(sorted.length / size))
  const activePage = Math.min(page, pageCount - 1)
  const start = activePage * size
  const shown = sorted.slice(start, start + size)
  const allShown =
    shown.length > 0 && shown.every((row) => selected.has(row.id))
  const someShown = shown.some((row) => selected.has(row.id))
  const totalSelected = rows.reduce(
    (n, row) => n + (selected.has(row.id) ? 1 : 0),
    0
  )
  const activeCursor =
    shown.some((row) =>
      [0, 1, 2].some((col) => cursor === controlId(row.id, col))
    ) || ["sort", "status", "all"].includes(cursor)
      ? cursor
      : "sort"
  const sortLabel = { label: "이름", status: "상태" } as const
  function changeSort(key: GridSort["key"], add: boolean) {
    const existing = order.find((item) => item.key === key)
    const item = {
      key,
      direction: existing?.direction === "asc" ? "desc" : "asc",
    } as const
    setOrder(
      add && existing
        ? order.map((column) => (column.key === key ? item : column))
        : add
          ? [...order, item]
          : [item]
    )
    setPage(0)
  }
  function ariaSort(key: GridSort["key"]) {
    if (order[0]?.key !== key) return undefined
    return order[0].direction === "asc"
      ? ("ascending" as const)
      : ("descending" as const)
  }
  function sortIcon(key: GridSort["key"]) {
    const index = order.findIndex((item) => item.key === key)
    if (index < 0) return null
    return (
      <>
        {order[index].direction === "asc" ? <ArrowUp /> : <ArrowDown />}
        {multi && <sup className="text-[9px] tabular-nums">{index + 1}</sup>}
      </>
    )
  }
  function go(next: number) {
    setPage(next)
    setCursor("sort")
  }
  function commit() {
    if (!editing) return
    const value = editing.label.trim()
    if (value) onEdit(editing.id, value)
    setEditing(undefined)
  }
  return (
    <div className="overflow-auto rounded-2xl border bg-popover text-sm">
      <header className="flex flex-wrap items-center justify-between gap-1 border-b px-3 py-2">
        <span className="text-xs font-semibold">항목 {rows.length}개</span>
        <Button
          type="button"
          size="xs"
          variant={multi ? "secondary" : "ghost"}
          aria-pressed={multi}
          onClick={() => {
            if (multi) setOrder(order.slice(0, 1))
            setMulti(!multi)
          }}
        >
          다중 정렬
        </Button>
      </header>
      <table
        role="grid"
        aria-label="항목 편집"
        aria-rowcount={rows.length + 1}
        aria-multiselectable
        className="w-full table-fixed border-collapse"
        onKeyDown={(event) => {
          const target = event.target
          if (
            !(target instanceof HTMLElement) ||
            !target.matches("[data-grid-control]")
          )
            return
          const row = Number(target.dataset.gridRow)
          const col = Number(target.dataset.gridCol)
          const next =
            event.key === "ArrowDown"
              ? [row + 1, col]
              : event.key === "ArrowUp"
                ? [row - 1, col]
                : event.key === "ArrowRight"
                  ? [
                      row,
                      col +
                        (getComputedStyle(event.currentTarget).direction ===
                        "rtl"
                          ? -1
                          : 1),
                    ]
                  : event.key === "ArrowLeft"
                    ? [
                        row,
                        col +
                          (getComputedStyle(event.currentTarget).direction ===
                          "rtl"
                            ? 1
                            : -1),
                      ]
                    : event.key === "Home"
                      ? [event.ctrlKey ? -1 : row, 0]
                      : event.key === "End"
                        ? [event.ctrlKey ? shown.length - 1 : row, 2]
                        : null
          if (!next) return
          event.preventDefault()
          const [r, c] = next
          const id =
            r === -1
              ? ["all", "sort", "status"][c]
              : shown[r] && controlId(shown[r].id, c)
          if (id)
            event.currentTarget
              .querySelector<HTMLElement>(
                `[data-grid-control="${CSS.escape(id)}"]`
              )
              ?.focus()
        }}
      >
        <colgroup>
          <col style={{ width: "2.5rem" }} />
          <col style={{ width }} />
          <col />
        </colgroup>
        <thead className="bg-muted/50 text-xs text-muted-foreground">
          <tr aria-rowindex={1}>
            <th scope="col" className="p-2">
              <Checkbox
                aria-label="이 페이지 모두 선택"
                data-grid-control="all"
                data-grid-row={-1}
                data-grid-col={0}
                checked={allShown ? true : someShown ? "indeterminate" : false}
                disabled={!shown.length}
                onFocus={() => setCursor("all")}
                tabIndex={activeCursor === "all" ? 0 : -1}
                onCheckedChange={(checked) =>
                  setSelected((current) => {
                    const next = new Set(current)
                    for (const row of shown) {
                      if (checked) next.add(row.id)
                      else next.delete(row.id)
                    }
                    return next
                  })
                }
              />
            </th>
            <th
              scope="col"
              aria-sort={ariaSort("label")}
              className="relative px-2 py-1.5 text-start"
            >
              <Button
                aria-label="이름"
                data-grid-control="sort"
                data-grid-row={-1}
                data-grid-col={1}
                tabIndex={activeCursor === "sort" ? 0 : -1}
                onFocus={() => setCursor("sort")}
                variant="ghost"
                size="xs"
                onClick={(event) =>
                  changeSort("label", multi || event.shiftKey)
                }
              >
                이름 {sortIcon("label")}
              </Button>
              <ColumnResizeHandle
                label="이름 열 너비"
                min={76}
                max={160}
                value={width}
                onValueChange={setWidth}
              />
            </th>
            <th
              scope="col"
              aria-sort={ariaSort("status")}
              className="px-2 py-1.5 text-start"
            >
              <Button
                id={gridId + "-status"}
                aria-label="상태"
                data-grid-control="status"
                data-grid-row={-1}
                data-grid-col={2}
                tabIndex={activeCursor === "status" ? 0 : -1}
                onFocus={() => setCursor("status")}
                variant="ghost"
                size="xs"
                onClick={(event) =>
                  changeSort("status", multi || event.shiftKey)
                }
              >
                상태 {sortIcon("status")}
              </Button>
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((row, rowIndex) => (
            <tr
              key={row.id}
              className="border-t border-foreground/5 transition-colors hover:bg-foreground/4 aria-selected:bg-blue-500/10"
              aria-selected={selected.has(row.id)}
              aria-rowindex={start + rowIndex + 2}
            >
              <td className="py-3 ps-3 align-middle">
                <Checkbox
                  id={controlId(row.id, 0)}
                  data-grid-control={controlId(row.id, 0)}
                  data-grid-row={rowIndex}
                  data-grid-col={0}
                  tabIndex={activeCursor === controlId(row.id, 0) ? 0 : -1}
                  onFocus={() => setCursor(controlId(row.id, 0))}
                  aria-label={row.label + " 선택"}
                  checked={selected.has(row.id)}
                  onCheckedChange={(checked) =>
                    setSelected((current) => {
                      const next = new Set(current)
                      if (checked) next.add(row.id)
                      else next.delete(row.id)
                      return next
                    })
                  }
                />
              </td>
              <td className="p-1.5">
                {editing?.id === row.id ? (
                  <Input
                    autoFocus
                    aria-label="이름 편집"
                    className="h-7"
                    value={editing.label}
                    onChange={(e) =>
                      setEditing({ ...editing, label: e.target.value })
                    }
                    onBlur={commit}
                    onKeyDown={(e) => {
                      if (e.nativeEvent.isComposing) return
                      if (e.key === "Enter") {
                        e.preventDefault()
                        commit()
                        requestAnimationFrame(() => {
                          const cell = document.getElementById(
                            controlId(row.id, 1)
                          )
                          if (cell) cell.focus()
                          else
                            document.getElementById(gridId + "-status")?.focus()
                        })
                      }
                      if (e.key === "Escape") {
                        e.stopPropagation()
                        setEditing(undefined)
                        requestAnimationFrame(() =>
                          document.getElementById(controlId(row.id, 1))?.focus()
                        )
                      }
                    }}
                  />
                ) : (
                  <Button
                    id={controlId(row.id, 1)}
                    data-grid-control={controlId(row.id, 1)}
                    data-grid-row={rowIndex}
                    data-grid-col={1}
                    tabIndex={activeCursor === controlId(row.id, 1) ? 0 : -1}
                    onFocus={() => setCursor(controlId(row.id, 1))}
                    variant="ghost"
                    size="xs"
                    className="max-w-full justify-start text-sm"
                    aria-label={row.label + " 편집"}
                    onClick={() => setEditing(row)}
                  >
                    <span className="truncate">{row.label}</span>
                  </Button>
                )}
              </td>
              <td
                id={controlId(row.id, 2)}
                data-grid-control={controlId(row.id, 2)}
                data-grid-row={rowIndex}
                data-grid-col={2}
                tabIndex={activeCursor === controlId(row.id, 2) ? 0 : -1}
                onFocus={() => setCursor(controlId(row.id, 2))}
                className="p-2 text-xs text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                {row.status}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && (
        <p className="p-3 text-sm text-muted-foreground">
          표시할 항목이 없어요.
        </p>
      )}
      <footer className="flex items-center justify-between border-t px-3 py-1.5 text-xs text-muted-foreground">
        <span role="status">{totalSelected}개 선택</span>
        {pageCount > 1 && (
          <nav
            aria-label="표 페이지"
            className="flex items-center gap-1 tabular-nums"
          >
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label="이전 표 페이지"
              disabled={activePage === 0}
              onClick={() => go(activePage - 1)}
            >
              <ChevronLeft />
            </Button>
            <span role="status">
              {activePage + 1} / {pageCount}
            </span>
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label="다음 표 페이지"
              disabled={activePage === pageCount - 1}
              onClick={() => go(activePage + 1)}
            >
              <ChevronRight />
            </Button>
          </nav>
        )}
      </footer>
      <p className="sr-only" aria-live="polite">
        {order
          .map(
            ({ key, direction }) =>
              sortLabel[key] +
              " " +
              (direction === "asc" ? "오름차순" : "내림차순")
          )
          .join(", ")}
      </p>
    </div>
  )
}

export function HoloCard({
  children,
  className,
  ...props
}: React.ComponentProps<"article">) {
  function clear(el: HTMLElement) {
    for (const key of ["--holo-x", "--holo-y", "--pitch", "--yaw"])
      el.style.removeProperty(key)
  }
  return (
    <article
      data-slot="holo-card"
      data-holo=""
      {...props}
      className={cn(
        "group/holo relative isolate overflow-hidden rounded-2xl bg-zinc-950 p-5 text-white shadow-md ring-1 ring-white/10 ring-inset motion-safe:[transform:perspective(760px)_rotateX(var(--pitch,0deg))_rotateY(var(--yaw,0deg))] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:duration-100",
        className
      )}
      onPointerMove={(event) => {
        props.onPointerMove?.(event)
        const el = event.currentTarget
        if (
          event.defaultPrevented ||
          event.pointerType === "touch" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          el.closest('[data-ui-motion="reduce"]')
        )
          return
        const rect = el.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height
        el.style.setProperty("--holo-x", x * 100 + "%")
        el.style.setProperty("--holo-y", y * 100 + "%")
        el.style.setProperty("--pitch", (0.5 - y) * 13 + "deg")
        el.style.setProperty("--yaw", (x - 0.5) * 13 + "deg")
      }}
      onPointerLeave={(e) => {
        clear(e.currentTarget)
        props.onPointerLeave?.(e)
      }}
      onPointerCancel={(e) => {
        clear(e.currentTarget)
        props.onPointerCancel?.(e)
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-70 transition-opacity duration-300 group-hover/holo:opacity-100"
        style={{
          background:
            "radial-gradient(ellipse at var(--holo-x,85%) var(--holo-y,15%), #80cfff47, #8f6af721 30%, transparent 68%),linear-gradient(125deg,#fff1,transparent 48%,#45c9d71a)",
        }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#fff2_0.65px,transparent_0.8px)] bg-size-[4px_4px]"
      />
      {children}
    </article>
  )
}
