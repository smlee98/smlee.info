"use client"

import { useId, useRef, useState, type FormEvent } from "react"
import { ListChecks, Plus, Undo2 } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/sml/switch"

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
  const id = useId()
  const [tasks, setTasks] = useState(initialTasks)
  const [hidden, setHidden] = useState(false)
  const [draft, edit] = useState("")
  const [previous, remember] = useState<Task[]>()
  const list = useRef<HTMLUListElement>(null)
  const seq = useRef(0)
  const input = useRef<HTMLInputElement>(null)
  const { done, visible, remaining } = taskProgress(tasks, hidden)
  function apply(next: Task[]) {
    remember(tasks)
    setTasks(next)
    onChange?.(next)
  }
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!draft.trim()) return
    apply([
      ...tasks,
      { id: id + "-" + seq.current++, title: draft.trim(), done: false },
    ])
    toast.success("할 일을 추가했어요.")
    edit("")
    input.current?.focus()
  }
  return (
    <section
      className="studio-block studio-block-padded grid max-w-[26rem] gap-5 text-sm"
      data-block-preview="tasks"
      aria-labelledby={id}
    >
      <header className="flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <ListChecks aria-hidden size={20} />
        </span>
        <div>
          <p className="text-xs/4 text-muted-foreground">Studio · 작업</p>
          <h3 id={id} className="text-base/5 font-semibold tracking-tight">
            내 할 일
          </h3>
        </div>
      </header>
      <div className="grid gap-2 rounded-2xl bg-muted/55 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-medium tabular-nums">
            {tasks.length}개 중 {done}개 완료
          </span>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            완료 숨기기
            <Switch size="sm" checked={hidden} onCheckedChange={setHidden} />
          </label>
        </div>
        <Progress
          aria-label="할 일 진행률"
          value={done}
          max={tasks.length || 1}
          className="h-1.5"
        />
      </div>
      {visible.length ? (
        <ul
          ref={list}
          className="-mt-2 divide-y divide-border/65"
          aria-label="할 일 목록"
        >
          {visible.map((t, index) => (
            <li key={t.id}>
              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 py-2">
                <Checkbox
                  checked={t.done}
                  onCheckedChange={(value) => {
                    apply(
                      tasks.map((other) =>
                        other.id === t.id
                          ? { ...other, done: value === true }
                          : other
                      )
                    )
                    if (hidden && value)
                      requestAnimationFrame(() => {
                        const boxes =
                          list.current?.querySelectorAll<HTMLElement>(
                            '[role="checkbox"]'
                          )
                        const target =
                          boxes?.[index] ?? boxes?.[index - 1] ?? input.current
                        target?.focus()
                      })
                  }}
                />
                <span
                  className={
                    "min-w-0 wrap-anywhere " +
                    (t.done
                      ? "text-muted-foreground line-through"
                      : "font-medium")
                  }
                >
                  {t.title}
                </span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p className="my-1 text-sm text-muted-foreground">
          표시할 할 일이 없어요.
        </p>
      )}
      <form onSubmit={add} className="-mt-2 flex min-w-0 items-center gap-2">
        <Input
          value={draft}
          ref={input}
          onChange={(e) => edit(e.target.value)}
          aria-label="새 할 일"
          placeholder="새 할 일"
          maxLength={80}
          className="min-w-0"
        />
        <Button
          type="submit"
          size="icon"
          aria-label="할 일 추가"
          disabled={!draft.trim()}
        >
          <Plus aria-hidden />
        </Button>
      </form>
      <footer className="flex min-w-0 flex-wrap items-center gap-2 border-t border-border/65 pt-3">
        <p
          role="status"
          className="min-w-0 flex-1 text-xs text-muted-foreground"
        >
          {remaining}개 남음 ·{" "}
          {tasks.length ? Math.round((100 * done) / tasks.length) : 0}% 완료
        </p>
        <Button
          size="sm"
          type="button"
          variant="ghost"
          disabled={!previous}
          onClick={() => {
            if (!previous) return
            setTasks(previous)
            onChange?.(previous)
            remember(undefined)
            toast.success("마지막 변경을 되돌렸어요.")
            input.current?.focus()
          }}
        >
          <Undo2 aria-hidden />
          되돌리기
        </Button>
      </footer>
    </section>
  )
}
