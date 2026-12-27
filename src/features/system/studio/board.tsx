"use client"

import { useEffect, useRef, useState } from "react"
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Ellipsis,
  ListFilter,
  Undo2,
  X,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Kanban } from "@/components/ui/interactive-display"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { boardLanes } from "../blocks/task-board"
import { dayName, reviewId, shortDate } from "./data"
import { status } from "./draft"
import { canMove, filteredTasks, laneName, type Task } from "./model"
import { TaskSheet } from "./task-sheet"
import type { Studio } from "./use-studio"

const filters = {
  all: "모든 작업",
  open: "미완료",
  mine: "내 작업",
  unassigned: "담당자 없음",
}

export function Board({ studio }: { studio: Studio }) {
  const { state, dispatch, params, go, filter, selected, day } = studio
  const { tasks, document: doc, undo } = state
  const date = params.day && params.scope !== "all" ? day : null
  const rows = filteredTasks(tasks, date, filter)
  const lane = selected?.lane ?? params.lane ?? rows[0]?.lane ?? "todo"
  const column = rows.filter((t) => t.lane === lane)
  const moved = undo && tasks.find((t) => t.id === undo.id)
  const hidden = moved && !rows.includes(moved)
  const root = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const lastOpened = useRef<string | undefined>(selected?.id)
  useEffect(() => {
    if (selected) lastOpened.current = selected.id
  }, [selected])
  const moving = useRef<string>(null)
  const [blocked, warn] = useState("")
  const blockedReason =
    doc.phase === "complete"
      ? "반영을 마친 작업은 옮길 수 없어요."
      : doc.phase === "editing" || doc.phase === "returned"
        ? "가입 안내 문구를 승인해야 완료할 수 있어요."
        : "검토 중인 문서는 승인하거나 수정을 요청해 주세요."

  function focus(id?: string) {
    requestAnimationFrame(() => {
      if (!root.current) return
      const options =
        root.current.querySelectorAll<HTMLButtonElement>("[data-open-task]")
      const target = Array.from(options).find(
        (el) => el.dataset.openTask === id && el.getClientRects().length > 0
      )
      const el = target ?? heading.current
      el?.focus({ preventScroll: true })
      el?.scrollIntoView({ block: "nearest", behavior: "instant" })
    })
  }
  function move(id: string, to: string, before?: string) {
    if (!canMove(state, id, to)) {
      warn(blockedReason)
      return
    }
    warn("")
    dispatch({ type: "move", id, to, before })
    go({ lane: to })
    focus(id)
  }
  function menu(task: Task) {
    const siblings = rows.filter((t) => t.lane === task.lane)
    const index = siblings.indexOf(task)
    const allowed = (dest: string) => canMove(state, task.id, dest)
    const send = (to: string, before?: string) => {
      moving.current = task.id
      move(task.id, to, before)
    }
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={task.label + " 이동"}
            className="absolute end-0.5 top-0.5 text-muted-foreground"
          >
            <Ellipsis aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-56"
          onCloseAutoFocus={(e) => {
            if (moving.current === task.id) {
              e.preventDefault()
              moving.current = null
              focus(task.id)
            }
          }}
        >
          <DropdownMenuLabel>{laneName(task.lane)}에서 이동</DropdownMenuLabel>
          {boardLanes
            .filter((next) => next.id !== task.lane)
            .map((next) => (
              <DropdownMenuItem
                key={next.id}
                onSelect={() => send(next.id)}
                disabled={!allowed(next.id)}
              >
                {laneName(task.lane)} → {next.label}
              </DropdownMenuItem>
            ))}
          {index > 0 && allowed(task.lane) && (
            <DropdownMenuItem
              onSelect={() => send(task.lane, siblings[index - 1].id)}
            >
              <ArrowUp aria-hidden />
              같은 열에서 위로
            </DropdownMenuItem>
          )}
          {index < siblings.length - 1 && allowed(task.lane) && (
            <DropdownMenuItem
              onSelect={() => send(task.lane, siblings[index + 2]?.id)}
            >
              <ArrowDown aria-hidden />
              같은 열에서 아래로
            </DropdownMenuItem>
          )}
          {task.id === reviewId && (
            <p className="px-2 py-1.5 text-xs/5 break-keep text-muted-foreground">
              {blockedReason}
            </p>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  }
  function card(task: Task) {
    return (
      <>
        <button
          type="button"
          data-open-task={task.id}
          className="grid w-full min-w-0 scroll-mt-36 gap-3 rounded-lg p-1 text-start text-sm focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() => {
            go({ item: task.id, lane: task.lane })
          }}
        >
          <strong className="min-h-6 pe-7 leading-5 font-semibold tracking-tight wrap-anywhere break-keep">
            {task.label}
          </strong>
          {task.id === reviewId && (
            <span className="w-fit rounded-md bg-secondary px-1.5 py-1 text-xs leading-none font-medium text-(--ui-secondary-fg,var(--foreground))">
              {status[doc.phase]}
            </span>
          )}
          <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {task.owner === "미정" ? "담당 미정" : task.owner}
            <span className="inline-flex items-center gap-1 tabular-nums">
              <CalendarDays aria-hidden className="size-3.5" />
              {shortDate(task.due)}
              <span className="sr-only"> 마감</span>
            </span>
          </span>
        </button>
        {menu(task)}
      </>
    )
  }
  return (
    <div
      ref={root}
      className="grid min-w-0 gap-4 p-3.5 @min-[34rem]/studio:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          ref={heading}
          tabIndex={-1}
          className="scroll-mt-36 text-base font-semibold tracking-tight outline-none"
        >
          {date ? dayName(date) + " 작업" : "전체 일정"}{" "}
          <span className="ms-0.5 text-sm text-muted-foreground">
            {rows.length}건
          </span>
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          {date && (
            <Button
              type="button"
              variant="tertiary"
              size="sm"
              className="gap-1"
              aria-label="날짜 필터 해제"
              onClick={() => {
                go({ scope: "all", lane: null })
                focus()
              }}
            >
              {shortDate(date)}
              <X aria-hidden className="size-3.5!" />
            </Button>
          )}
          <Select
            value={filter}
            onValueChange={(value) =>
              go({ filter: value === "all" ? null : value, lane: null })
            }
          >
            <SelectTrigger
              size="sm"
              aria-label="저장된 필터"
              className="gap-1.5 text-[13px]"
            >
              <ListFilter aria-hidden />
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {Object.entries(filters).map(([id, label]) => (
                <SelectItem value={id} key={id}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      {blocked && (
        <p role="alert" className="text-[13px] text-destructive">
          {blocked}
        </p>
      )}
      <div className="min-w-0 @max-[42rem]/studio:hidden">
        <Kanban
          tasks={rows}
          lanes={boardLanes}
          onChange={(task) => move(task.id, task.lane)}
          onMove={(task, before) => move(task.id, task.lane, before)}
          canMove={(task, to) => canMove(state, task.id, to)}
          onMoveBlocked={() => warn(blockedReason)}
          renderTask={(row) => card(rows.find((t) => t.id === row.id)!)}
        />
      </div>
      <div className="grid min-w-0 gap-3 @min-[42rem]/studio:hidden">
        <div
          role="group"
          aria-label="상태별 작업"
          className="grid grid-cols-3 rounded-xl bg-muted p-1"
        >
          {boardLanes.map((l) => (
            <button
              type="button"
              key={l.id}
              aria-pressed={lane === l.id}
              onClick={() => go({ lane: l.id })}
              className="min-h-9 rounded-lg text-[13px] font-medium text-muted-foreground transition-colors duration-(--ui-enter) focus-visible:outline-2 focus-visible:outline-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs"
            >
              {l.label}{" "}
              <span className="ms-0.5 text-xs tabular-nums">
                {rows.filter((t) => t.lane === l.id).length}
              </span>
            </button>
          ))}
        </div>
        <ul aria-label={laneName(lane)} className="grid gap-2">
          {column.map((task) => (
            <li
              className="relative rounded-2xl border border-border/75 bg-card p-2.5 shadow-xs"
              key={task.id}
            >
              {card(task)}
            </li>
          ))}
        </ul>
        {!!rows.length && !column.length && (
          <p className="py-6 text-center text-sm text-muted-foreground">
            이 단계에는 작업이 없어요.
          </p>
        )}
      </div>
      {!rows.length && (
        <div className="grid justify-items-center gap-2 py-4">
          <p className="text-sm text-muted-foreground">
            조건에 맞는 작업이 없어요.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              go({ filter: null, scope: "all", lane: null })
              focus()
            }}
          >
            전체 보드 보기
          </Button>
        </div>
      )}
      {undo && moved ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/55 px-3 py-2 text-[13px]">
          <p aria-live="polite" className="min-w-0 break-keep">
            {moved.label} ·{" "}
            {undo.lane === moved.lane
              ? "순서 변경"
              : laneName(undo.lane) + " → " + laneName(moved.lane)}
            {hidden && " · 현재 필터에서 제외됐어요."}
          </p>
          {hidden && (
            <Button
              size="sm"
              variant="secondary"
              type="button"
              onClick={() => {
                go({ scope: "all", filter: null, lane: moved.lane })
                focus(moved.id)
              }}
            >
              옮긴 작업 보기
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="px-2"
            onClick={() => {
              warn("")
              dispatch({ type: "undo" })
              const visible = filteredTasks(
                [{ ...moved, lane: undo.lane }],
                date,
                filter
              ).length
              go(
                visible
                  ? { lane: undo.lane }
                  : { lane: undo.lane, filter: null, scope: "all" }
              )
              focus(undo.id)
            }}
          >
            <Undo2 aria-hidden />
            되돌리기
          </Button>
        </div>
      ) : (
        <p className="text-xs/5 break-keep text-muted-foreground">
          작업을 눌러 담당자와 기록을 확인하세요.{" "}
          <span className="@max-[42rem]/studio:hidden">카드를 끌거나 </span>이동
          메뉴로 단계를 바꿀 수 있어요.
        </p>
      )}
      <TaskSheet
        studio={studio}
        outsideFilter={!!selected && !rows.includes(selected)}
        restore={() => focus(lastOpened.current)}
      />
    </div>
  )
}
