import { describe, expect, it } from "vitest"

import { moveKanbanTask } from "@/components/ui/interactive-display"

import { changeRatio, dailyTrend, reviewId } from "./data"
import {
  dirty,
  filteredTasks,
  hasInputs,
  initialStudio,
  restoreStudio,
  studioReducer,
  type Action,
  type StudioState,
} from "./model"

const sequence = (state: StudioState, ...steps: Action[]) =>
  steps.reduce(studioReducer, state)
const key = { taskId: reviewId, version: 1 }
const review = (state: StudioState) =>
  state.tasks.find((t) => t.id === reviewId)!
const request: Action = { type: "request", ...key }
const approve: Action = { type: "approve", ...key }
const start = () => sequence(initialStudio(), request, approve)
const done: Action = { ...key, type: "settle", ok: true, attempt: 1 }

describe("private studio · same population across the three screens", () => {
  it("uses daily observations and the preceding period, not the funnel", () => {
    const trend = dailyTrend("week", "signups")
    expect(trend).toMatchObject({
      total: 344,
      peak: { label: "12.22", value: 68 },
      previous: 307,
    })
    expect(dailyTrend("week", "visits")).toMatchObject({
      total: 8133,
      previous: 6740,
    })
    const short = dailyTrend("recent", "signups")
    expect(short).toMatchObject({ total: 182, previous: 130 })
    expect(short.total!).toBeGreaterThan(short.goal)
    expect(changeRatio(0, 10)).toBe(-1)
    expect(changeRatio(1, 2)).toBe(-0.5)
    expect(changeRatio(1, 0)).toBeNull()
    expect(changeRatio(1, null)).toBeNull()
    expect(changeRatio(0, 1, 1)).toBeNull()
  })
  it("restores relative order after a move without reverting later edits", () => {
    const original = initialStudio()
    const next = sequence(
      original,
      { type: "move", id: reviewId, to: "doing", before: "delivery" },
      { type: "assign", owner: "한유진", id: reviewId },
      { type: "comment", id: reviewId, text: "초점과 읽는 순서" },
      { type: "post", id: reviewId }
    )
    expect(
      filteredTasks(next.tasks, "2026-12-22", "mine").map((t) => t.id)
    ).toEqual([reviewId, "delivery"])
    const restored = studioReducer(next, { type: "undo" })
    expect(
      restored.tasks.filter((t) => t.lane === "todo").map((t) => t.id)
    ).toEqual([reviewId, "labels"])
    expect(review(restored).comments.at(-1)?.body).toBe("초점과 읽는 순서")
    expect(review(restored).owner).toBe("한유진")
    expect(studioReducer(restored, { type: "undo" })).toBe(restored)
  })
  it("rejects invalid destinations, duplicate references and a shortcut to approval", () => {
    const s = initialStudio()
    for (const to of ["archive", "done"])
      expect(studioReducer(s, { type: "move", id: reviewId, to })).toBe(s)
    const item = review(s)
    expect(moveKanbanTask(s.tasks, item, "delivery")).toBe(s.tasks)
    expect(moveKanbanTask(s.tasks, item, item.id)).toBe(s.tasks)
    expect(moveKanbanTask(s.tasks, { ...item, id: "missing" })).toBe(s.tasks)
    const sorted = moveKanbanTask(s.tasks, item)
    expect(sorted.filter((t) => t.lane === "todo").map((t) => t.id)).toEqual([
      "labels",
      reviewId,
    ])
    expect(sorted).toHaveLength(s.tasks.length)
    expect(new Set(sorted.map((t) => t.id)).size).toBe(s.tasks.length)
  })
  it("invalidates old approvals and decisions for another task before any side effect", () => {
    const asked = studioReducer(initialStudio(), request)
    const edits = studioReducer(asked, {
      type: "edit",
      ...key,
      index: 1,
      text: "다시 보내 주세요.",
    })
    expect(dirty(edits.document)).toBe(true)
    expect(studioReducer(edits, approve)).toBe(edits)
    const next = sequence(
      edits,
      { type: "save", ...key },
      { ...request, version: 2 }
    )
    expect(next.document.versions).toHaveLength(2)
    expect(
      sequence(next, approve, done, {
        ...approve,
        version: 2,
        taskId: "labels",
      })
    ).toBe(next)
    expect(next.document.attempt).toBe(0)
    expect(next.events.filter((e) => e.kind === "approve")).toHaveLength(0)
  })
  it("will not consume an unsubmitted question or rejection reason on approval", () => {
    for (const type of ["question", "reason"] as const) {
      const asked = sequence(initialStudio(), request, {
        type,
        text: "작성 중인 내용",
      })
      expect(studioReducer(asked, approve)).toBe(asked)
      expect(restoreStudio(JSON.stringify(asked))?.document[type]).toBe(
        "작성 중인 내용"
      )
      const cleared = studioReducer(asked, { type, text: "" })
      expect(studioReducer(cleared, approve).document.phase).toBe("running")
    }
  })
  it("runs once after repeated approvals and commits only a matching retry", () => {
    const active = start()
    expect(
      sequence(active, approve, approve, {
        type: "edit",
        ...key,
        index: 0,
        text: "later",
      })
    ).toBe(active)
    expect(active.document.attempt).toBe(1)
    const failed = studioReducer(active, { ...done, ok: false })
    expect(failed.document.versions).toEqual(active.document.versions)
    expect(review(failed).lane).toBe("doing")
    const retry = sequence(
      failed,
      { type: "retry", ...key },
      { type: "retry", ...key },
      done
    )
    expect(retry.document.phase).toBe("running")
    const success = sequence(
      retry,
      { ...done, attempt: 2 },
      { ...done, attempt: 2 },
      request,
      approve
    )
    expect(success.events.filter((e) => e.kind === "complete")).toHaveLength(1)
    expect(review(success).lane).toBe("done")
    expect(
      studioReducer(success, { type: "move", id: reviewId, to: "todo" })
    ).toBe(success)
    expect(dailyTrend("week", "signups").total).toBe(344)
    expect(restoreStudio(JSON.stringify(success))).toEqual(success)
  })
  it("rejects a whitespace-only revision after a return", () => {
    const returned = sequence(
      initialStudio(),
      request,
      { type: "reason", text: "문구를 다듬어 주세요." },
      { ...key, type: "reject" }
    )
    const padded = studioReducer(returned, {
      ...key,
      type: "edit",
      index: 0,
      text: " " + returned.document.edits[0] + "  ",
    })
    const after = sequence(
      padded,
      { ...key, type: "save" },
      { ...key, type: "request", version: 2 }
    )
    expect(after).toBe(padded)
    expect(after.document.versions).toHaveLength(1)
    expect(after.document.phase).toBe("returned")
  })
  it("does not send an unsent reason against a later version without confirmation", () => {
    const text = "첫 문장이 모호해요."
    const updated = sequence(
      initialStudio(),
      request,
      { type: "reason", text },
      { ...key, type: "edit", index: 0, text: "다음 단계로 이동하세요." },
      { ...key, type: "save" },
      { ...key, type: "request", version: 2 }
    )
    const reject: Action = { ...key, type: "reject", version: 2 }
    expect(updated.document.reason).toBe(text)
    expect(studioReducer(updated, reject)).toBe(updated)
    const restored = restoreStudio(JSON.stringify(updated))!
    expect(studioReducer(restored, reject)).toBe(restored)
    const confirmed = sequence(restored, { type: "reason", text }, reject)
    expect(confirmed.document.phase).toBe("returned")
    expect(confirmed.events.at(-1)).toMatchObject({
      version: 2,
      kind: "reject",
      detail: text,
    })
  })
  it("keeps the version when the same generated copy is requested again", () => {
    const q = "더 짧게",
      attachment: Action = { type: "attach", value: "guide" }
    const generated = sequence(
      initialStudio(),
      attachment,
      { type: "question", text: q },
      { ...key, type: "generate", question: q }
    )
    expect(generated.document.versions).toHaveLength(2)
    const repeated = sequence(
      generated,
      { type: "question", text: q },
      { ...key, type: "generate", question: q, version: 2 }
    )
    expect(repeated.document.versions).toHaveLength(2)
    expect(repeated.events).toEqual(generated.events)
    expect(repeated.document.question).toBe(q)
  })
  it("preserves a rejection, returns the task and requires a revised draft", () => {
    const asked = studioReducer(initialStudio(), request)
    const reject: Action = { type: "reject", ...key }
    expect(studioReducer(asked, reject)).toBe(asked)
    const back = sequence(
      asked,
      { type: "reason", text: "근거가 필요해요." },
      reject,
      request
    )
    expect(review(back).lane).toBe("todo")
    expect(back.document.phase).toBe("returned")
    expect(back.events.at(-1)?.detail).toBe("근거가 필요해요.")
    const q = "더 짧게"
    const invalid = sequence(
      back,
      { type: "question", text: q },
      { type: "attach", value: "expired" }
    )
    const write: Action = { ...key, type: "generate", question: q }
    expect(studioReducer(invalid, write)).toBe(invalid)
    const generated = sequence(
      invalid,
      { type: "attach", value: "guide" },
      write
    )
    expect(generated.document.versions.at(-1)?.question).toBe(q)
    expect(generated.document.phase).toBe("editing")
    expect(studioReducer(generated, approve)).toBe(generated)
  })
  it("does not replay interrupted execution; malformed and duplicate records cannot load", () => {
    const active = start()
    const resumed = restoreStudio(JSON.stringify(active))!
    expect(resumed.document.phase).toBe("failed")
    expect(resumed.document.attempt).toBe(1)
    expect(resumed.events.filter((e) => e.kind === "complete")).toHaveLength(0)
    for (const raw of [
      "{",
      "{}",
      JSON.stringify({ ...active, tasks: [...active.tasks, review(active)] }),
    ])
      expect(restoreStudio(raw)).toBeNull()
    const next = studioReducer(resumed, {
      type: "comment",
      id: reviewId,
      text: "수정 중",
    })
    expect(hasInputs(next)).toBe(true)
    const reset = sequence(next, { type: "reset" }, done)
    expect(reset).toEqual(initialStudio())
    expect(hasInputs(reset)).toBe(false)
  })
})
