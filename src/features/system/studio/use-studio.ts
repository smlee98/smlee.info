"use client"

import { useEffect, useReducer, useRef, useState } from "react"
import { parseAsString, useQueryStates } from "nuqs"
import { toast } from "sonner"

import { waitForStep } from "../blocks/execution"
import {
  dailyTrend,
  defaultDay,
  reviewId,
  type Indicator,
  type Period,
} from "./data"
import {
  currentDraft,
  initialStudio,
  restoreStudio,
  studioReducer,
  versionOf,
  type VersionKey,
} from "./model"

export const screens = {
  "scenario-dashboard": "개요",
  kanban: "보드",
  "scenario-assistant": "문서",
} as const
export type Screen = keyof typeof screens
export type Simulate = (
  input: VersionKey & { lines: readonly string[] },
  signal: AbortSignal
) => Promise<void>
const simulate: Simulate = (_, signal) => waitForStep(1000, signal)
const storage = "sml:templates:signup:v1"
const fields = {
  component: parseAsString,
  space: parseAsString,
  project: parseAsString,
  day: parseAsString,
  period: parseAsString,
  metric: parseAsString,
  filter: parseAsString,
  item: parseAsString,
  scope: parseAsString,
  lane: parseAsString,
}
export type LocationPatch = Partial<Record<keyof typeof fields, string | null>>
const clear: LocationPatch = Object.fromEntries(
  Object.keys(fields)
    .filter((key) => key !== "component")
    .map((key) => [key, null])
)

const temporary = "이 탭에서는 화면을 새로고침하면 시연 기록이 사라져요."

// Private, tab-scoped recovery only. Never share a draft between windows or persist it across reloads.
const unsaved = new WeakMap<Window, string>()

function readSession() {
  // A quota failure can leave an older value readable. Never prefer it
  // over the current tab’s unsaved draft after returning from the gallery.
  try {
    const latest = unsaved.get(window)
    const state = restoreStudio(latest ?? sessionStorage.getItem(storage))
    return {
      state: state ?? initialStudio(),
      notice: !state
        ? "이전 시연 기록을 읽지 못해 처음 상태로 열었어요."
        : latest
          ? temporary
          : "",
    }
  } catch {
    return { state: initialStudio(), notice: temporary }
  }
}

export function useStudio(screen: Screen, execute: Simulate = simulate) {
  const [params, write] = useQueryStates(fields)
  const [initial] = useState(readSession)
  const [state, dispatch] = useReducer(studioReducer, initial.state)
  const [notice, setNotice] = useState(initial.notice)
  const [revision, resetView] = useReducer((n) => n + 1, 0)
  const doc = state.document
  const storageWarning = useRef(!!initial.notice)
  const completed = useRef(doc.phase === "complete")
  const version = versionOf(doc)
  const saved = currentDraft(doc)
  const running = doc.phase === "running"
  const { attempt, taskId } = doc

  useEffect(() => {
    const serialized = JSON.stringify(state)
    try {
      sessionStorage.setItem(storage, serialized)
      unsaved.delete(window)
    } catch {
      unsaved.set(window, serialized)
      try {
        sessionStorage.removeItem(storage)
      } catch {
        /* No browser storage available. */
      }
      if (!storageWarning.current)
        toast.error(
          "시연 기록을 저장하지 못했어요. 새로고침하면 변경이 사라져요."
        )
      storageWarning.current = true
    }
  }, [state])
  useEffect(() => {
    if (!running) return
    const controller = new AbortController()
    const { signal } = controller
    function finish(ok: boolean) {
      if (!signal.aborted)
        dispatch({ type: "settle", taskId, version, attempt, ok })
    }
    void Promise.resolve()
      .then(() => {
        if (!signal.aborted)
          return execute({ taskId, version, lines: saved.lines }, signal)
      })
      .then(
        () => finish(true),
        () => finish(false)
      )
    return () => controller.abort()
  }, [running, execute, taskId, version, saved, attempt])
  useEffect(() => {
    if (doc.phase === "complete" && !completed.current)
      toast.success("가입 안내 문구를 시연 화면에 반영했어요.")
    completed.current = doc.phase === "complete"
  }, [doc.phase])

  function go(next: LocationPatch, push = false) {
    void write(next, {
      history: push ? "push" : "replace",
      shallow: true,
      scroll: false,
    })
  }
  function navigate(component: Screen, next: LocationPatch = {}) {
    go(
      {
        component,
        project: null,
        item: component === "scenario-assistant" ? reviewId : null,
        ...next,
      },
      true
    )
  }
  function reset() {
    dispatch({ type: "reset" })
    go(clear)
    resetView()
    setNotice(unsaved.has(window) ? temporary : "")
  }
  const period: Period = params.period === "recent" ? "recent" : "week"
  const metric: Indicator = params.metric === "visits" ? "visits" : "signups"
  const days = dailyTrend(period, metric).points
  const validDay = !params.day || days.some((p) => p.date === params.day)
  const day = validDay && params.day ? params.day : defaultDay
  const filter: "mine" | "open" | "unassigned" | "all" =
    params.filter === "mine" ||
    params.filter === "open" ||
    params.filter === "unassigned"
      ? params.filter
      : "all"
  const selected = state.tasks.find((t) => t.id === params.item)
  const personal = params.space === "personal"
  const standalone =
    screen === "scenario-dashboard"
      ? params.project === "system" || params.project === "blog"
      : params.project === "sample"
  const invalid =
    !validDay ||
    (params.period && params.period !== period) ||
    (params.filter && params.filter !== filter) ||
    (params.metric && params.metric !== metric) ||
    (params.project && params.project !== "signup" && !standalone) ||
    (params.scope && params.scope !== "all") ||
    (params.lane && !["todo", "doing", "done"].includes(params.lane)) ||
    (params.space && !personal && params.space !== "studio") ||
    (params.item &&
      (!selected ||
        (screen === "scenario-assistant" && params.item !== reviewId)))
  return {
    state,
    dispatch,
    screen,
    notice,
    reset,
    revision,
    running,
    go,
    navigate,
    metric,
    period,
    day,
    personal,
    standalone,
    selected,
    filter,
    params,
    invalid,
    recover: () => go(clear),
    back: () => go({ ...clear, component: null }),
  }
}
export type Studio = ReturnType<typeof useStudio>
