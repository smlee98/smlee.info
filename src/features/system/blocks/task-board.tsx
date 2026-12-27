"use client"

import { useId, useRef, useState } from "react"
import { Columns3, Ellipsis, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Kanban,
  moveKanbanTask,
  type KanbanTask,
} from "@/components/ui/interactive-display"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

const lanes = [
  { id: "todo", label: "할 일" },
  { id: "doing", label: "진행 중" },
  { id: "done", label: "완료" },
]
export { lanes as boardLanes }
const sample: KanbanTask[] = [
  {
    id: "feedback",
    label: "피드백 정리",
    detail: "인터뷰 3건을 검토해요.",
    lane: "todo",
    tag: "리서치",
  },
  {
    id: "assets",
    label: "아이콘 에셋 검수",
    detail: "누락된 아이콘을 확인해요.",
    lane: "todo",
    tag: "디자인",
  },
  {
    id: "guide",
    label: "가이드 작성",
    detail: "컴포넌트 사용 예제를 모아요.",
    lane: "doing",
    tag: "문서",
  },
  {
    id: "test",
    label: "터치 동작 확인",
    detail: "작은 화면에서 다시 확인했어요.",
    lane: "done",
    tag: "검수",
  },
]
export default function Example({
  initialTasks = sample,
  onChange,
}: {
  initialTasks?: KanbanTask[]
  onChange?: (tasks: KanbanTask[]) => void
} = {}) {
  const id = useId()
  const [tasks, setTasks] = useState(initialTasks)
  const [prev, remember] = useState<{ tasks: KanbanTask[]; item: KanbanTask }>()
  const [lane, select] = useState("todo")
  const menuMove = useRef<string | null>(null)
  const root = useRef<HTMLElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  function focusTask(id: string) {
    requestAnimationFrame(() => {
      const candidates = root.current?.querySelectorAll<HTMLElement>(
        "[data-task-id],[data-compact-task]"
      )
      const target = Array.from(candidates ?? []).find(
        (el) =>
          (el.dataset.taskId ?? el.dataset.compactTask) === id &&
          el.getClientRects().length > 0
      )
      ;(target ?? heading.current)?.focus()
    })
  }
  function move(item: KanbanTask, beforeId?: string) {
    const next = moveKanbanTask(tasks, item, beforeId)
    const original = tasks.find((t) => t.id === item.id)
    if (next === tasks || !original) return
    remember({ tasks, item: original })
    setTasks(next)
    select(item.lane)
    onChange?.(next)
  }
  function menu(task: KanbanTask) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={task.label + " 이동"}
            data-compact-task={task.id}
          >
            <Ellipsis aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(e) => {
            if (menuMove.current === task.id) {
              e.preventDefault()
              menuMove.current = null
              focusTask(task.id)
            }
          }}
        >
          {lanes
            .filter((next) => next.id !== task.lane)
            .map((next) => (
              <DropdownMenuItem
                key={next.id}
                onSelect={() => {
                  menuMove.current = task.id
                  move({ ...task, lane: next.id })
                }}
              >
                {next.label + (next.id === "done" ? "로 이동" : "으로 이동")}
              </DropdownMenuItem>
            ))}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
  const moved = tasks.find((t) => t.id === prev?.item.id)
  const label = (id: string) => lanes.find((slot) => slot.id === id)?.label
  return (
    <section
      ref={root}
      className="studio-block studio-block-padded grid max-w-[54rem] gap-5 text-sm"
      aria-labelledby={id}
      data-block-preview="task-board"
    >
      <header className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300">
          <Columns3 aria-hidden size={17} />
        </span>
        <div>
          <p className="text-xs/4 text-muted-foreground">
            Studio · 새 버전 준비
          </p>
          <h3
            id={id}
            ref={heading}
            tabIndex={-1}
            className="text-base/5 font-semibold tracking-tight"
          >
            작업 상태
          </h3>
        </div>
      </header>
      <div className="hidden @min-[32rem]:block">
        <Kanban
          renderMenu={menu}
          tasks={tasks}
          lanes={lanes}
          onChange={move}
          onMove={move}
        />
      </div>
      <div className="grid min-w-0 gap-2 @min-[32rem]:hidden">
        <ToggleGroup
          type="single"
          value={lane}
          onValueChange={(value) => value && select(value)}
          aria-label="작업 단계"
          className="grid w-full grid-cols-3 gap-1"
        >
          {lanes.map(({ id, label }) => (
            <ToggleGroupItem
              key={id}
              value={id}
              className="h-9 min-w-0 rounded-lg px-1 text-xs"
            >
              {label}{" "}
              <span className="tabular-nums">
                {tasks.filter((t) => t.lane === id).length}
              </span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ul className="grid gap-2 rounded-2xl bg-muted/55 p-2">
          {tasks.some((t) => t.lane === lane) ? (
            tasks
              .filter((t) => t.lane === lane)
              .map((task) => (
                <li
                  key={task.id}
                  className="flex min-w-0 items-start justify-between gap-1.5 rounded-xl border border-border/60 bg-popover px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-semibold break-keep">{task.label}</p>
                    <p className="mt-1 text-xs break-keep text-muted-foreground">
                      {task.detail}
                    </p>
                    {task.tag && (
                      <Badge variant="secondary" className="mt-2">
                        {task.tag}
                      </Badge>
                    )}
                  </div>
                  {menu(task)}
                </li>
              ))
          ) : (
            <li className="px-3 py-6 text-center text-muted-foreground">
              이 단계에 작업이 없어요.
            </li>
          )}
        </ul>
      </div>
      <footer className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border/65 pt-3">
        <p className="min-w-0 flex-1 text-xs break-keep text-muted-foreground">
          {prev && moved ? (
            <>
              <span className="font-medium text-foreground">{moved.label}</span>{" "}
              ·{" "}
              {prev.item.lane === moved.lane
                ? label(moved.lane) + " 안에서 순서 변경"
                : label(prev.item.lane) + " → " + label(moved.lane)}
            </>
          ) : (
            "카드 메뉴에서 단계를 바꿀 수 있어요."
          )}
        </p>
        <Button
          size="sm"
          variant="ghost"
          disabled={!prev}
          onClick={() => {
            if (!prev) return
            setTasks(prev.tasks)
            onChange?.(prev.tasks)
            select(prev.item.lane)
            remember(undefined)
            focusTask(prev.item.id)
            toast.success("이전 위치로 되돌렸어요.")
          }}
        >
          <Undo2 aria-hidden />
          되돌리기
        </Button>
      </footer>
    </section>
  )
}
