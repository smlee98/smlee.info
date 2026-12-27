"use client"

import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Kanban,
  moveKanbanTask,
  type KanbanTask,
} from "@/components/ui/interactive-display"

const lanes = [
  { id: "todo", label: "할 일" },
  { id: "doing", label: "진행 중" },
  { id: "done", label: "완료" },
]
export default function Example() {
  const [tasks, setTasks] = useState([
    {
      id: "1",
      label: "피드백 정리",
      lane: "todo",
      detail: "사용성 테스트 3건",
      tag: "리서치",
    },
    {
      id: "2",
      label: "가이드 작성",
      lane: "doing",
      detail: "카드 사용 규칙",
      tag: "문서",
    },
    {
      id: "3",
      label: "구성 검토",
      lane: "todo",
      detail: "첫 화면 정리",
      tag: "디자인",
    },
    {
      id: "4",
      label: "동작 확인",
      lane: "done",
      detail: "키보드와 터치",
      tag: "검증",
    },
  ])

  const [previous, setPrevious] = useState<{
    items: typeof tasks
    id: string
  }>()
  const board = useRef<HTMLDivElement>(null)
  function move(task: KanbanTask, before?: string) {
    const next = moveKanbanTask(tasks, task, before)
    if (next === tasks) return
    setPrevious({ items: tasks, id: task.id })
    setTasks(next)
  }
  return (
    <div className="@container grid w-full max-w-2xl min-w-0 gap-1" ref={board}>
      <Kanban tasks={tasks} lanes={lanes} onMove={move} onChange={move} />
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="me-auto ps-1 text-xs text-muted-foreground @min-[27.5rem]:hidden">
          {lanes.length}개 열 · 좌우로 넘기기
        </span>
        <Button
          variant="ghost"
          size="sm"
          disabled={!previous}

          onClick={() => {
            if (!previous) return
            setTasks(previous.items)
            setPrevious(undefined)
            requestAnimationFrame(() =>
              Array.from(
                board.current?.querySelectorAll<HTMLElement>(
                  "[data-task-id]"
                ) ?? []
              )
                .find((item) => item.dataset.taskId === previous.id)
                ?.focus()
            )
          }}
        >
          이동 되돌리기
        </Button>
      </div>
    </div>
  )
}
