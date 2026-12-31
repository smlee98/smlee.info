import { describe, expect, it } from "vitest"

import { initialState, reduce, rhythms } from "./state"

describe("비교 화면의 저장과 방향 전환", () => {
  it("저장한 버튼만 진행과 결과를 표시하고 편집하면 표시를 지워요", () => {
    const start = reduce(initialState(), { type: "save", source: "long" })
    const changed = reduce(start, { type: "direction", value: "3" })
    const done = reduce(changed, { type: "finish", request: start.pending! })
    expect(done).toMatchObject({ source: "long", status: "success" })
    expect(reduce(done, { type: "enabled", value: true })).toMatchObject({
      source: null,
      status: "idle",
    })
  })

  it("U4 조정을 취소하거나 시작값으로 돌아오면 기본 리듬이 유지돼요", () => {
    const start = initialState()
    const input = {
      type: "previewTime",
      direction: "1",
      field: "press",
      value: 85,
    } as const
    const moved = reduce(start, input)
    expect(moved.rhythmDraft?.press).toBe(85)
    expect(reduce(moved, { ...input, value: 200 })).toEqual(start)
    const next = reduce(moved, { type: "direction", value: "2" })
    expect(next.rhythmDraft).toBeNull()
    expect(next.rhythm).toBeNull()
    expect(reduce(next, { ...input, value: 200 })).toBe(next)
  })

  it("U4 키보드 확정 후 같은 값이 들어와도 임시 조정이 남지 않아요", () => {
    const committed = reduce(initialState(), {
      type: "adjust",
      value: { press: 60 },
    })
    const input = {
      type: "previewTime",
      direction: "1",
      field: "press",
      value: 60,
    } as const
    expect(reduce(committed, input)).toEqual(committed)
    const moved = reduce(committed, { ...input, value: 85 })
    expect(reduce(moved, input)).toEqual(committed)
    expect(reduce(moved, { type: "defaultRhythm" })).toEqual(initialState())
    expect(reduce(moved, { type: "reset" })).toEqual(initialState("1", 1))
  })

  it("U1 비활성 상태에서 저장을 막고 초기화하면 비교 조건도 복원해요", () => {
    const dark = reduce(initialState("3"), { type: "theme", value: "dark" })
    const context = reduce(dark, { type: "context", value: true })
    const armed = reduce(context, { type: "failNext", value: true })
    const locked = reduce(armed, { type: "disabled", value: true })
    expect(reduce(locked, { type: "save", source: "short" })).toBe(locked)
    expect(reduce(locked, { type: "enabled", value: true })).toBe(locked)
    expect(reduce(locked, { type: "reset" })).toEqual(initialState("3", 1))
  })

  it("U1 두 버튼을 연달아 눌러도 저장은 한 번만 시작해요", () => {
    const start = reduce(initialState(), { type: "save", source: "short" })
    expect(reduce(start, { type: "save", source: "long" })).toBe(start)
    expect(reduce(start, { type: "volume", value: 65 })).toBe(start)
    expect(reduce(start, { type: "enabled", value: true })).toBe(start)
    const reset = reduce(start, { type: "reset" })
    const next = reduce(reset, { type: "save", source: "short" })
    expect(reduce(reset, { type: "finish", request: start.pending! })).toBe(
      reset
    )
    expect(reduce(next, { type: "finish", request: start.pending! })).toBe(next)
  })

  it("U1 실패한 설정을 유지해 재시도하고 확정된 편집 뒤에만 결과를 지워요", () => {
    const enabled = reduce(initialState(), { type: "enabled", value: true })
    const changed = reduce(enabled, { type: "volume", value: 65 })
    const armed = reduce(changed, { type: "failNext", value: true })
    const start = reduce(armed, { type: "save", source: "short" })
    const failed = reduce(start, { type: "finish", request: start.pending! })
    expect(failed).toMatchObject({
      status: "error",
      settings: { enabled: true, volume: 65 },
      saved: { enabled: false, volume: 40 },
    })
    const retry = reduce(failed, { type: "save", source: "short" })
    const done = reduce(retry, { type: "finish", request: retry.pending! })
    expect(done.status).toBe("success")
    expect(done.saved).toEqual(changed.settings)
    expect(reduce(done, { type: "volume", value: 65 })).toBe(done)
    expect(reduce(done, { type: "volume", value: 60 }).status).toBe("idle")
  })

  it("U4 방향과 비활성 전환은 임시 음량만 되돌려요", () => {
    const draft = reduce(initialState(), { type: "draft", value: 65 })
    expect(reduce(draft, { type: "disabled", value: true }).draft).toBe(40)
    expect(reduce(draft, { type: "direction", value: "2" }).draft).toBe(40)
    const start = reduce(initialState(), { type: "save", source: "short" })
    const next = reduce(start, { type: "direction", value: "3" })
    expect(next.pending).toBe(start.pending)
    expect(
      reduce(next, { type: "finish", request: start.pending! }).status
    ).toBe("success")
  })

  it("U4 시간 0과 공통 조정을 유지하고 초기화는 방향을 남겨요", () => {
    const shared = reduce(initialState(), {
      type: "adjust",
      value: { press: 0, release: 0 },
    })
    const next = reduce(shared, { type: "direction", value: "2" })
    expect(next.rhythm).toEqual({ press: 0, release: 0, curve: "1" })
    const reduced = reduce(next, { type: "reduced", value: true })
    expect(reduce(reduced, { type: "defaultRhythm" })).toEqual({
      ...reduced,
      rhythm: null,
    })
    expect(reduce(reduced, { type: "reset" })).toEqual(initialState("2", 1))
    expect(rhythms["2"].press).toBe(200)
  })
})
