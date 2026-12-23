"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export default function Example() {
  const [tasks, setTasks] = useState([true, false])
  const selected = tasks.every(Boolean)
    ? true
    : tasks.some(Boolean)
      ? "indeterminate"
      : false

  return (
    <fieldset className="grid gap-2.5 [--parent-check-size:1rem]">
      <legend className="sr-only">출시 준비</legend>
      <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold">
        <Checkbox
          className="size-(--parent-check-size)"
          checked={selected}
          onCheckedChange={(next) => setTasks([next === true, next === true])}
        />
        모든 작업 완료
      </label>
      <div className="ms-[calc((var(--parent-check-size)_-_1px)/2)] grid gap-2.5 border-s ps-4">
        {["초안 검토", "팀에 공유"].map((label, i) => (
          <label
            key={label}
            className="flex cursor-pointer items-center gap-2.5 text-sm"
          >
            <Checkbox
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
              className="relative text-foreground transition-colors after:absolute after:inset-x-0 after:top-1/2 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-150 data-[done=true]:text-muted-foreground data-[done=true]:after:scale-x-100 data-[done=true]:after:delay-100 motion-reduce:after:transition-none"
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
