"use client"

import { useId, useRef, useState } from "react"
import {
  Check,
  Columns3,
  Ellipsis,
  ListChecks,
  Plus,
  Undo2,
} from "lucide-react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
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
export function TaskWorkspace({
  start = "board",
  initialTasks = sample,
  onChange,
}: {
  start?: "list" | "board" | "kanban"
  initialTasks?: KanbanTask[]
  onChange?: (tasks: KanbanTask[]) => void
} = {}) {
  const id = useId()
  const [view, setView] = useState(start === "list" ? "list" : "board")
  const [hidden, hide] = useState(false)
  const [draft, edit] = useState("")
  const seq = useRef(0)
  const input = useRef<HTMLInputElement>(null)

  const [tasks, setTasks] = useState(initialTasks)
  const done = tasks.filter((t) => t.lane === "done").length
  const visible = tasks.filter((t) => !hidden || t.lane !== "done")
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
      className="@container mx-auto grid w-full max-w-[60rem] min-w-0 gap-5 text-sm"
      aria-labelledby={id}
      data-block-preview={start === "list" ? "tasks" : "task-board"}
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3
            id={id}
            ref={heading}
            tabIndex={-1}
            className="text-xl font-semibold tracking-tight outline-none"
          >
            오늘 할 일
          </h3>
          <p className="mt-1 text-muted-foreground tabular-nums">
            {tasks.length}개 중 {done}개 완료
          </p>
        </div>
        <ToggleGroup
          type="single"
          aria-label="보기 방식"
          value={view}
          onValueChange={(v) => {
            if (v) setView(v)
          }}
          className="rounded-[14px] bg-muted p-1"
        >
          <ToggleGroupItem
            value="list"
            className="h-10 gap-1 rounded-[11px] px-3 data-[state=on]:bg-card"
          >
            <ListChecks size={16} />
            목록
          </ToggleGroupItem>
          <ToggleGroupItem
            value="board"
            className="h-10 gap-1 rounded-[11px] px-3 data-[state=on]:bg-card"
          >
            <Columns3 size={16} />
            보드
          </ToggleGroupItem>
        </ToggleGroup>
      </header>
      <div
        role="progressbar"
        aria-label="할 일 진행률"
        aria-valuemin={0}
        aria-valuemax={tasks.length || 1}
        aria-valuenow={done}
        className="h-1.5 overflow-hidden rounded-full bg-foreground/10"
      >
        <div
          className="h-full origin-left rounded-full bg-(--ui-action,var(--primary)) transition-transform duration-200 motion-reduce:transition-none"
          style={{
            transform: "scaleX(" + done / Math.max(1, tasks.length) + ")",
          }}
        />
      </div>
      <form
        className="flex min-w-0 items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          const text = draft.trim()
          if (!text) return
          const item = {
            id: id + "-" + seq.current++,
            label: text,
            lane: "todo",
          }
          const next = [item, ...tasks]
          remember({ tasks, item })
          setTasks(next)
          select("todo")
          onChange?.(next)
          edit("")
          input.current?.focus()
          toast.success("할 일을 추가했어요.")
        }}
      >
        <Input
          ref={input}
          value={draft}
          className="h-11 min-w-0 flex-1 rounded-xl bg-card"
          aria-label="새 할 일"
          placeholder="새 할 일"
          maxLength={90}
          onChange={(e) => edit(e.target.value)}
        />
        <Button
          type="submit"
          aria-label="할 일 추가"
          className="size-11 rounded-xl"
          disabled={!draft.trim()}
        >
          <Plus aria-hidden />
        </Button>
      </form>
      {view === "list" ? (
        <div className="grid gap-2">
          <label className="flex min-h-9 items-center gap-2 justify-self-end text-[13px]">
            <input
              type="checkbox"
              checked={hidden}
              onChange={(e) => hide(e.target.checked)}
            />
            완료 숨기기
          </label>
          <ul
            aria-label="할 일 목록"
            className="divide-y divide-border/60 rounded-[18px] bg-card px-3"
          >
            {visible.map((item) => (
              <li key={item.id} className="flex items-center gap-2 py-1.5">
                <label className="flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.lane === "done"}
                    onChange={(e) => {
                      move({
                        ...item,
                        lane: e.target.checked ? "done" : "todo",
                      })
                      if (e.target.checked && hidden) input.current?.focus()
                    }}
                    className="peer sr-only"
                  />
                  <span className="grid size-6 shrink-0 place-items-center rounded-[8px] border border-foreground/25 text-transparent transition-colors peer-checked:border-transparent peer-checked:bg-(--ui-solid,var(--primary)) peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                    <Check aria-hidden size={15} strokeWidth={3} />
                  </span>
                  <span className="text-[15px] font-medium wrap-anywhere peer-checked:text-muted-foreground peer-checked:line-through">
                    {item.label}
                  </span>
                </label>
                <span className="text-xs whitespace-nowrap text-muted-foreground">
                  {label(item.lane)}
                </span>
                {menu(item)}
              </li>
            ))}
            {!visible.length && (
              <li className="py-6 text-center text-muted-foreground">
                표시할 할 일이 없어요.
              </li>
            )}
          </ul>
        </div>
      ) : (
        <>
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
        </>
      )}
      <footer className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-border/65 pt-3">
        <p className="min-w-0 flex-1 text-xs break-keep text-muted-foreground">
          {prev && moved ? (
            <>
              <span className="font-medium text-foreground">{moved.label}</span>{" "}
              ·{" "}
              {!prev.tasks.some((t) => t.id === moved.id)
                ? "할 일 추가"
                : prev.item.lane === moved.lane
                  ? label(moved.lane) + " 안에서 순서 변경"
                  : label(prev.item.lane) + " → " + label(moved.lane)}
            </>
          ) : (
            "더 보기에서 작업 단계를 바꿀 수 있어요."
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
            if (!prev.tasks.some((t) => t.id === prev.item.id))
              input.current?.focus()
            else focusTask(prev.item.id)
            toast.success("마지막 변경을 되돌렸어요.")
          }}
        >
          <Undo2 aria-hidden />
          되돌리기
        </Button>
      </footer>
    </section>
  )
}
