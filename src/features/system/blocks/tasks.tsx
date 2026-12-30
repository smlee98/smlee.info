"use client"

import { TaskWorkspace } from "@/components/sml/task-workspace"

type Task = { id: string; title: string; done: boolean }
const sample: Task[] = [
  { id: "research", title: "사용성 테스트 정리", done: true },
  { id: "review", title: "컴포넌트 피드백 반영", done: false },
  { id: "release", title: "배포 노트 초안", done: false },
]
export function taskProgress<T extends Pick<Task, "done">>(
  tasks: readonly T[],
  hideDone = false
) {
  const visible = tasks.filter((task) => !hideDone || !task.done)
  const done = tasks.filter((task) => task.done).length
  return { done, visible, remaining: tasks.length - done }
}

export default function Example({
  initialTasks = sample,
  onChange,
}: { initialTasks?: Task[]; onChange?: (tasks: Task[]) => void } = {}) {
  return (
    <TaskWorkspace
      start="list"
      initialTasks={initialTasks.map((item) => ({
        id: item.id,
        label: item.title,
        lane: item.done ? "done" : "todo",
      }))}
      onChange={(next) =>
        onChange?.(
          next.map((item) => ({
            id: item.id,
            title: item.label,
            done: item.lane === "done",
          }))
        )
      }
    />
  )
}
