import { z } from "zod"

import { moveKanbanTask } from "@/components/ui/interactive-display"

import { matchingTasks, type Condition } from "../blocks/saved-filters"
import { boardLanes } from "../blocks/task-board"
import { compose, firstDraft, owners, reviewId } from "./data"

const lane = z.enum(["todo", "doing", "done"])
const person = z.enum(owners)
const taskSchema = z.object({
  id: z.string(),
  label: z.string(),
  lane,
  day: z.string(),
  due: z.string(),
  owner: person,
  context: z.string(),
  comment: z.string(),
  comments: z.array(z.object({ name: z.string(), body: z.string() })),
})
const versionSchema = z.object({
  lines: z.array(z.string().trim().min(1)).length(firstDraft.length),
  question: z.string().optional(),
})
const eventSchema = z.object({
  taskId: z.string(),
  kind: z.enum([
    "move",
    "owner",
    "comment",
    "draft",
    "request",
    "reject",
    "approve",
    "failure",
    "complete",
  ]),
  title: z.string(),
  detail: z.string(),
  version: z.number().int().positive().optional(),
})
const studioSchema = z.object({
  schema: z.literal(1),
  tasks: z.array(taskSchema),
  undo: z
    .object({ id: z.string(), lane, before: z.string().optional() })
    .optional(),
  events: z.array(eventSchema),
  document: z.object({
    taskId: z.literal(reviewId),
    versions: z.array(versionSchema).nonempty(),
    edits: z.array(z.string()).length(firstDraft.length),
    question: z.string(),
    reason: z.string(),
    reasonVersion: z.number().int().positive().optional(),
    attachment: z.enum(["guide", "expired"]).nullable(),
    phase: z.enum([
      "editing",
      "requested",
      "running",
      "failed",
      "complete",
      "returned",
    ]),
    requested: z.number().int().positive().optional(),
    attempt: z.number().int().nonnegative(),
  }),
})

export type StudioState = z.infer<typeof studioSchema>
export type Task = StudioState["tasks"][number]
export type Draft = StudioState["document"]
export type Lane = Task["lane"]
export type Owner = Task["owner"]
export type StudioEvent = StudioState["events"][number]
export type VersionKey = { taskId: string; version: number }
type Card = Pick<
  Task,
  "id" | "label" | "owner" | "day" | "due" | "lane" | "context"
>
const cards: Card[] = [
  {
    id: reviewId,
    label: "가입 안내 문구 검토",
    owner: "김서아",
    day: "2026-12-22",
    due: "2026-12-24",
    lane: "todo",
    context:
      "인증 메일을 못 받은 분도 다음 행동을 알 수 있게 두 문장을 다듬어요.",
  },
  {
    id: "labels",
    label: "인증 버튼 이름 맞추기",
    owner: "미정",
    day: "2026-12-23",
    due: "2026-12-26",
    lane: "todo",
    context: "메일과 인증 화면에서 같은 동사를 쓰는지 확인해요.",
  },
  {
    id: "delivery",
    label: "인증 메일 수신 테스트",
    owner: "한유진",
    day: "2026-12-22",
    due: "2026-12-23",
    lane: "doing",
    context:
      "테스트 계정으로 재발송한 메일이 가장 최근 순서로 보이는지 확인해요.",
  },
  {
    id: "guide",
    label: "도움말 링크 확인",
    owner: "박하린",
    day: "2026-12-21",
    due: "2026-12-25",
    lane: "doing",
    context: "가입 화면과 도움말에 있는 절차를 대조해요.",
  },
  {
    id: "research",
    label: "가입 문의 유형 정리",
    owner: "한유진",
    day: "2026-12-17",
    due: "2026-12-20",
    lane: "done",
    context: "샘플 문의를 인증 전후로 나눠 정리했어요.",
  },
]
export function initialStudio(): StudioState {
  return {
    schema: 1,
    tasks: cards.map((card) => ({
      ...card,
      comment: "",
      comments:
        card.id === reviewId
          ? [
              {
                name: "김서아",
                body: "인증 메일을 다시 받는 방법도 안내해 주세요.",
              },
            ]
          : [],
    })),
    events: [],
    document: {
      taskId: reviewId,
      versions: [{ lines: firstDraft }],
      edits: firstDraft,
      question: "",
      reason: "",
      attachment: null,
      phase: "editing",
      attempt: 0,
    },
  }
}
export const versionOf = (doc: Draft) => doc.versions.length
export const currentDraft = (doc: Draft) => doc.versions[versionOf(doc) - 1]
export const dirty = (doc: Draft) =>
  doc.edits.some((line, i) => line !== currentDraft(doc).lines[i])
// Keep raw edits until the user explicitly saves/discards. Only a material
// change to the stored copy may create a new version and expire approval.
export function hasRevision(doc: Draft, lines: readonly string[] = doc.edits) {
  const previous = currentDraft(doc).lines
  return (
    lines.length === previous.length &&
    lines.every((line) => line.trim()) &&
    lines.some((line, i) => line.trim() !== previous[i])
  )
}
export const laneName = (id: string) =>
  boardLanes.find((l) => l.id === id)?.label
export function hasInputs(state: StudioState) {
  const doc = state.document
  return Boolean(
    dirty(doc) ||
    doc.question ||
    doc.reason ||
    doc.attachment ||
    state.tasks.some((t) => t.comment)
  )
}
export function canMove(state: StudioState, id: string, to: string) {
  if (!lane.safeParse(to).success) return false
  const doc = state.document
  if (id !== doc.taskId) return true
  if (doc.phase === "complete") return false
  if (
    doc.phase === "requested" ||
    doc.phase === "running" ||
    doc.phase === "failed"
  )
    return to === "doing"
  return to !== "done"
}
export function filteredTasks(
  tasks: Task[],
  day: string | null,
  filter: "all" | "mine" | "open" | "unassigned"
) {
  const annotated = tasks
    .filter((t) => !day || day === t.day)
    .map((task) => {
      const matches: Condition[] = []
      if (task.owner === owners[0]) matches.push("mine")
      if (task.owner === "미정") matches.push("unassigned")
      if (task.lane !== "done") matches.push("open")
      return { task, matches }
    })
  return matchingTasks(annotated, filter === "all" ? [] : [filter]).map(
    (row) => row.task
  )
}
export type Action =
  | { type: "reset" }
  | { type: "move"; id: string; to: string; before?: string }
  | { type: "undo" }
  | { type: "assign"; id: string; owner: Owner }
  | { type: "comment"; id: string; text: string }
  | { type: "post"; id: string }
  | { type: "question" | "reason"; text: string }
  | { type: "attach"; value: Draft["attachment"] }
  | ({ type: "edit"; index: number; text: string } & VersionKey)
  | ({ type: "generate"; question: string } & VersionKey)
  | ({
      type: "save" | "discard" | "request" | "reject" | "approve" | "retry"
    } & VersionKey)
  | ({ type: "settle"; attempt: number; ok: boolean } & VersionKey)

function log(state: StudioState, event: StudioEvent): StudioState {
  return { ...state, events: [...state.events, event] }
}
function relocate(
  state: StudioState,
  id: string,
  to: string,
  before?: string,
  undo = false
): StudioState {
  const { tasks } = state
  const item = tasks.find((t) => t.id === id)
  if (!item || !canMove(state, id, to)) return state
  const moved = moveKanbanTask(tasks, { ...item, lane: to }, before)
  if (moved === tasks) return state
  const next = tasks
    .slice(tasks.indexOf(item) + 1)
    .find((t) => t.lane === item.lane)
  const from = laneName(item.lane)
  const target = laneName(to)
  return log(
    {
      ...state,
      tasks: moved,
      undo: undo ? undefined : { id, lane: item.lane, before: next?.id },
    },
    {
      taskId: id,
      kind: "move",
      title: undo
        ? "이동 되돌림"
        : item.lane === to
          ? "작업 순서 변경"
          : "작업 이동",
      detail: from + (item.lane === to ? " · 순서 변경" : " → " + target),
    }
  )
}

export function studioReducer(state: StudioState, action: Action): StudioState {
  const { tasks, document: doc } = state
  if (action.type === "reset") return initialStudio()
  if (action.type === "move")
    return relocate(state, action.id, action.to, action.before)
  if (action.type === "undo") {
    const undo = state.undo
    return undo ? relocate(state, undo.id, undo.lane, undo.before, true) : state
  }
  if ("id" in action) {
    const task = tasks.find((t) => t.id === action.id)
    if (!task) return state
    const patch = (fields: Partial<Task>) => ({
      ...state,
      tasks: tasks.map((t) => (t.id === task.id ? { ...t, ...fields } : t)),
    })
    if (action.type === "comment") return patch({ comment: action.text })
    if (action.type === "assign") {
      if (action.owner === task.owner) return state
      return log(patch({ owner: action.owner }), {
        taskId: task.id,
        kind: "owner",
        title: "담당자 변경",
        detail: task.owner + " → " + action.owner,
      })
    }
    if (!task.comment.trim()) return state
    return log(
      patch({
        comment: "",
        comments: [
          ...task.comments,
          { name: owners[0], body: task.comment.trim() },
        ],
      }),
      {
        taskId: task.id,
        kind: "comment",
        title: "댓글 작성",
        detail: "이번 시연",
      }
    )
  }
  if (doc.phase === "complete") return state
  const patch = (fields: Partial<Draft>) => ({
    ...state,
    document: { ...doc, ...fields },
  })
  const version = versionOf(doc)
  const taskId = doc.taskId
  const entry = (
    kind: StudioEvent["kind"],
    title: string,
    detail: string
  ): StudioEvent => ({ kind, title, detail, version, taskId })
  if (
    "version" in action &&
    (taskId !== action.taskId || version !== action.version)
  )
    return state
  if (action.type === "settle") {
    if (
      doc.phase !== "running" ||
      doc.requested !== version ||
      doc.attempt !== action.attempt
    )
      return state
    if (!action.ok)
      return log(
        patch({ phase: "failed" }),
        entry("failure", "반영 실패", "모의 실행을 다시 시도해 주세요.")
      )
    return log(
      {
        ...patch({ phase: "complete" }),
        undo: undefined,
        tasks: tasks.map((t) => (t.id === taskId ? { ...t, lane: "done" } : t)),
      },
      entry("complete", "반영 완료", "회원가입 안내 · 인증 화면")
    )
  }
  if (doc.phase === "running") return state
  switch (action.type) {
    case "attach":
      return patch({ attachment: action.value })
    case "question":
      return patch({ question: action.text })
    case "reason":
      return patch({
        reason: action.text,
        reasonVersion: action.text.trim() ? version : undefined,
      })
    case "edit":
      return patch({
        edits: doc.edits.map((text, i) =>
          i === action.index ? action.text : text
        ),
      })
    case "discard":
      return patch({ edits: currentDraft(doc).lines })
    case "save":
    case "generate": {
      const generated = action.type === "generate"
      if (
        generated
          ? doc.attachment !== "guide" ||
            !action.question.trim() ||
            action.question !== doc.question.trim() ||
            dirty(doc)
          : !dirty(doc)
      )
        return state
      const lines = generated
        ? compose(action.question)
        : doc.edits.map((line) => line.trim())
      if (!hasRevision(doc, lines)) return state
      const next = patch({
        phase: "editing",
        question: generated ? "" : doc.question,
        edits: lines,
        versions: [
          ...doc.versions,
          { lines, question: generated ? action.question : undefined },
        ],
      })
      return log(next, {
        ...entry(
          "draft",
          generated ? "자료를 바탕으로 작성" : "문장 수정",
          "새 초안 저장"
        ),
        version: version + 1,
      })
    }
    case "request":
      if (dirty(doc) || doc.phase !== "editing") return state
      return log(
        {
          ...patch({ phase: "requested", requested: version }),
          undo: undefined,
          tasks: tasks.map((t) =>
            t.id === taskId ? { ...t, lane: "doing" } : t
          ),
        },
        entry("request", "승인 요청", "진행 중 · 문구 검토")
      )
    case "reject":
      if (
        doc.phase !== "requested" ||
        doc.requested !== version ||
        dirty(doc) ||
        doc.reasonVersion !== version ||
        !doc.reason.trim()
      )
        return state
      return log(
        {
          ...patch({ phase: "returned", reason: "", reasonVersion: undefined }),
          undo: undefined,
          tasks: tasks.map((t) =>
            t.id === taskId ? { ...t, lane: "todo" } : t
          ),
        },
        entry("reject", "수정 요청", doc.reason.trim())
      )
    case "retry":
    case "approve":
      if (
        doc.phase !== (action.type === "retry" ? "failed" : "requested") ||
        doc.question.trim() ||
        doc.reason.trim() ||
        doc.requested !== version ||
        dirty(doc)
      )
        return state
      return log(
        patch({ phase: "running", attempt: doc.attempt + 1 }),
        entry(
          "approve",
          action.type === "retry" ? "다시 시도" : "승인",
          "인증 화면에 모의 반영"
        )
      )
  }
}

// Only recover complete studio sessions. Never replay an interrupted approval on refresh.
export function restoreStudio(raw: string | null): StudioState | null {
  if (!raw) return initialStudio()
  try {
    const result = studioSchema.safeParse(JSON.parse(raw))
    if (!result.success) return null
    const state = result.data
    const { tasks, document: doc, events } = state
    if (
      tasks.length !== cards.length ||
      cards.some((card) => !tasks.some((t) => t.id === card.id))
    )
      return null
    const subject = tasks.find((t) => t.id === doc.taskId)!
    const receipts = events.filter((e) => e.kind === "complete")
    if (
      (doc.phase === "complete") !== (subject.lane === "done") ||
      receipts.length !== Number(doc.phase === "complete")
    )
      return null
    if (
      receipts.length &&
      (receipts[0].taskId !== doc.taskId ||
        receipts[0].version !== versionOf(doc))
    )
      return null
    if (
      ["requested", "running", "failed", "complete"].includes(doc.phase) &&
      doc.requested !== versionOf(doc)
    )
      return null
    if (doc.phase === "running")
      return studioReducer(state, {
        type: "settle",
        taskId: doc.taskId,
        version: versionOf(doc),
        attempt: doc.attempt,
        ok: false,
      })
    return state
  } catch {
    return null
  }
}
