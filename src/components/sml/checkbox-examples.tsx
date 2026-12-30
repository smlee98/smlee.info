"use client"

import { useState } from "react"

import { Checkbox } from "@/components/ui/checkbox"

export function CheckboxExample() {
  const [tasks, setTasks] = useState([true, false, false])
  const count = tasks.filter(Boolean).length
  const selected = tasks.every(Boolean)
    ? true
    : tasks.some(Boolean)
      ? "indeterminate"
      : false

  return (
    <fieldset className="grid w-full max-w-64 min-w-0 gap-1 [--parent-check-size:1.25rem]">
      <legend className="mb-1 text-lg font-semibold">출시 준비</legend>
      <section className="flex items-center justify-between">
        <output className="order-last text-[15px] tabular-nums">
          진행 <strong>{count}</strong> / {tasks.length}
        </output>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[14px] font-semibold text-(--ui-secondary-fg,var(--primary)) pointer-coarse:min-h-11">
          <Checkbox
            className="size-(--parent-check-size)"
            checked={selected}
            onCheckedChange={(next) => setTasks(tasks.map(() => next === true))}
          />
          {selected === true ? "전체 해제" : "모두 완료로 표시"}
        </label>
      </section>
      <div
        role="progressbar"
        aria-label="출시 준비 진행률"
        aria-valuenow={count}
        aria-valuemin={0}
        aria-valuemax={tasks.length}
        className="h-1 w-full overflow-hidden rounded-full bg-foreground/10"
      >
        <span
          className="block h-full origin-left rounded-full bg-[var(--ui-mark,var(--ui-action,var(--primary)))] transition-transform duration-200 ease-out motion-reduce:transition-none"
          style={{ transform: "scaleX(" + count / tasks.length + ")" }}
        />
      </div>
      <div className="ms-[calc((var(--parent-check-size)_-_1px)/2)] grid gap-0 border-s ps-4">
        {[
          "초안 검토",
          "일정 확정",
          "확인한 출시 일정과 변경 사항을 팀에 공유",
        ].map((label, i) => (
          <label
            key={label}
            className="flex min-h-11 cursor-pointer items-start gap-2.5 py-2.5 text-[15px]/6 break-keep pointer-coarse:min-h-11"
          >
            <Checkbox
              className="mt-0.5 size-5"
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

export function ChannelExample() {
  const [options, setOptions] = useState(["email"])
  return (
    <fieldset className="grid w-full max-w-60 gap-1">
      <legend className="mb-2 text-[15px] font-semibold">소식 받는 곳</legend>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 border-b border-border/70 pb-1 text-[15px] font-medium pointer-coarse:min-h-11">
        <Checkbox
          checked={
            options.length === 2
              ? true
              : options.length
                ? "indeterminate"
                : false
          }
          onCheckedChange={(checked) =>
            setOptions(checked ? ["email", "app"] : [])
          }
        />
        전체 선택
      </label>
      {["email", "app"].map((name, index) => (
        <label
          key={name}
          className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[15px] pointer-coarse:min-h-11"
        >
          <Checkbox
            name="channels"
            value={name}
            checked={options.includes(name)}
            onCheckedChange={(v) =>
              setOptions((prior) =>
                v === true ? [...prior, name] : prior.filter((x) => x !== name)
              )
            }
          />
          {["이메일", "앱 알림"][index]}
        </label>
      ))}
      <output className="mt-1 text-xs text-muted-foreground">
        {options.length
          ? options.length + "개 채널로 새 소식을 보내요."
          : "한 채널 이상 선택해 주세요."}
      </output>
    </fieldset>
  )
}

export function DaysExample() {
  const items = ["월", "화", "수", "목", "금", "토", "일"]
  const [selected, setSelected] = useState<string[]>(["월"])
  return (
    <fieldset className="w-full max-w-72 min-w-0">
      <legend className="mb-2 text-sm font-medium">알림을 받을 요일</legend>
      <div className="grid grid-cols-7 gap-1">
        {items.map((item) => (
          <Checkbox
            key={item}
            asChild
            className="relative h-11 w-full min-w-0 rounded-xl text-[15px] font-medium text-foreground shadow-none data-[state=checked]:bg-[var(--ui-solid,var(--primary))] data-[state=checked]:font-semibold data-[state=checked]:text-[var(--ui-action-fg,var(--primary-foreground))] pointer-coarse:min-h-11"
            name="days"
            value={item}
            checked={selected.includes(item)}
            onCheckedChange={(checked) =>
              setSelected((prev) =>
                checked ? [...prev, item] : prev.filter((day) => day !== item)
              )
            }
          >
            <button type="button">{item}</button>
          </Checkbox>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-[14px] text-muted-foreground">
        <span>다음 주 </span>
        <output>
          {items.filter((day) => selected.includes(day)).join(", ") ||
            "선택된 요일이 없어요."}
        </output>
      </div>
    </fieldset>
  )
}
