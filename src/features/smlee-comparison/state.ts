export const names = { "1": "기본형", "2": "목록형", "3": "아이콘형" } as const
export type Direction = keyof typeof names
export const curves = {
  "1": "ease",
  "2": "cubic-bezier(.3,0,.2,1)",
  "3": "cubic-bezier(.34,1.56,.64,1)",
} as const
export const rhythms = {
  "1": { press: 200, release: 200, curve: "1" },
  "2": { press: 200, release: 200, curve: "1" },
  "3": { press: 200, release: 200, curve: "1" },
} as const
export type Rhythm = { press: number; release: number; curve: Direction }
export const saveDelay = 900
type Settings = { enabled: boolean; volume: number }
type Request = { settings: Settings; fail: boolean }
export type State = {
  direction: Direction
  resetId: number
  settings: Settings
  saved: Settings
  draft: number
  pending: Request | null
  source: "short" | "long" | null
  status: "idle" | "saving" | "error" | "success"
  disabled: boolean
  reduced: boolean
  failNext: boolean
  context: boolean
  theme: "light" | "dark" | null
  rhythm: Rhythm | null
  rhythmDraft: Rhythm | null
}
export function initialState(direction: Direction = "1", resetId = 0): State {
  const settings = { enabled: false, volume: 40 }
  return {
    direction,
    resetId,
    settings,
    saved: settings,
    draft: settings.volume,
    source: null,
    pending: null,
    status: "idle",
    disabled: false,
    reduced: false,
    failNext: false,
    context: false,
    theme: null,
    rhythm: null,
    rhythmDraft: null,
  }
}
type Option = "disabled" | "reduced" | "failNext" | "context"
export type Action =
  | { type: "reset" | "defaultRhythm" }
  | { type: "direction"; value: Direction }
  | { type: "theme"; value: State["theme"] }
  | { type: Option; value: boolean }
  | { type: "adjust"; value: Partial<Rhythm> }
  | {
      type: "previewTime"
      field: "press" | "release"
      direction: Direction
      value: number
    }
  | { type: "save"; source: "short" | "long" }
  | { type: "finish"; request: Request }
  | { type: "draft" | "volume"; value: number }
  | { type: "enabled"; value: boolean }

export function reduce(state: State, action: Action): State {
  const base = state.rhythm ?? rhythms[state.direction]
  const locked = state.disabled || Boolean(state.pending)
  switch (action.type) {
    case "reset":
      return initialState(state.direction, state.resetId + 1)
    case "direction":
      return {
        ...state,
        direction: action.value,
        draft: state.settings.volume,
        rhythmDraft: null,
      }
    case "disabled":
      return { ...state, disabled: action.value, draft: state.settings.volume }
    case "context":
    case "theme":
    case "reduced":
    case "failNext":
      return { ...state, [action.type]: action.value }
    case "defaultRhythm":
      return { ...state, rhythm: null, rhythmDraft: null }
    case "adjust":
      return {
        ...state,
        rhythm: { ...base, ...action.value },
        rhythmDraft: null,
      }
    case "previewTime":
      if (action.direction !== state.direction) return state
      return {
        ...state,
        rhythmDraft:
          action.value === base[action.field]
            ? null
            : { ...base, [action.field]: action.value },
      }
    case "save":
      if (locked) return state
      return {
        ...state,
        source: action.source,
        status: "saving",
        draft: state.settings.volume,
        pending: { settings: state.settings, fail: state.failNext },
        failNext: false,
      }
    case "finish":
      if (action.request !== state.pending) return state
      return {
        ...state,
        pending: null,
        status: action.request.fail ? "error" : "success",
        saved: action.request.fail ? state.saved : action.request.settings,
      }
    case "draft":
      return locked ? state : { ...state, draft: action.value }
    case "enabled":
    case "volume":
      if (locked || state.settings[action.type] === action.value) return state
      return {
        ...state,
        settings: { ...state.settings, [action.type]: action.value },
        draft: action.type === "volume" ? action.value : state.draft,
        status: "idle",
        source: null,
      }
  }
}
