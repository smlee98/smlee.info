"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export default function Example() {
  const [tasks, setTasks] = useState([true, false, false])
  const count = tasks.filter(Boolean).length
  const selected = tasks.every(Boolean)
    ? true
    : tasks.some(Boolean)
      ? "indeterminate"
      : false

  return (
    <fieldset className="grid max-w-56 min-w-0 gap-2 [--parent-check-size:1rem]">
      <legend className="sr-only">출시 준비</legend>
      <label className="flex min-h-8 cursor-pointer items-center gap-2.5 text-sm font-semibold pointer-coarse:min-h-11">
        <Checkbox
          className="size-(--parent-check-size)"
          checked={selected}
          onCheckedChange={(next) => setTasks(tasks.map(() => next === true))}
        />
        모든 작업 완료
        <output className="ms-auto text-xs text-muted-foreground tabular-nums">
          {count} / {tasks.length}
        </output>
      </label>
      <progress
        className="h-1 w-full overflow-hidden rounded-full accent-primary"
        aria-label="출시 준비 진행률"
        value={count}
        max={tasks.length}
      />
      <div className="ms-[calc((var(--parent-check-size)_-_1px)/2)] grid gap-1 border-s ps-4">
        {[
          "초안 검토",
          "일정 확정",
          "확인한 출시 일정과 변경 사항을 팀에 공유",
        ].map((label, i) => (
          <label
            key={label}
            className="flex min-h-8 cursor-pointer items-start gap-2.5 py-1.5 text-sm/5 break-keep pointer-coarse:min-h-11"
          >
            <Checkbox
              className="mt-0.5"
              checked={tasks[i]}
              onCheckedChange={(next) =>
                setTasks(
                  tasks.map((value, index) =>
                    index === i ? next === true : value
                  )
                )
              }
            />
            <span
              className="text-foreground line-through decoration-transparent transition-[color,text-decoration-color] duration-150 data-[done=true]:text-muted-foreground data-[done=true]:decoration-current data-[done=true]:delay-100 motion-reduce:transition-none"
              data-done={tasks[i]}
            >
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
