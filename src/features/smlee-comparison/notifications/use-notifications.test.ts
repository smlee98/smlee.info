import { describe, expect, it } from "vitest"

import {
  countChanges,
  initialNotifications as initial,
  reduceNotifications as reduce,
} from "./use-notifications"

describe("알림 설정", () => {
  const mail = reduce(initial, {
    type: "toggle",
    topic: "마감 알림",
    enabled: true,
  })
  const app = reduce(mail, { type: "channel", value: "앱" })
  const edited = reduce(app, { type: "toggle", topic: "댓글", enabled: false })

  it("다른 채널의 변경까지 합산하고 되돌려도 선택한 채널은 유지해요", () => {
    expect(countChanges(edited)).toBe(2)
    const armed = reduce(edited, { type: "retryExample", value: true })
    expect(armed.draft).toBe(edited.draft)
    const undone = reduce(armed, { type: "undo" })
    expect(undone.channel).toBe("앱")
    expect(undone.draft).toBe(initial.saved)
    expect(countChanges(undone)).toBe(0)
    expect(reduce(undone, { type: "save" })).toBe(undone)
  })

  it("저장 중에는 중복 요청과 설정 변경을 막아요", () => {
    const saving = reduce(edited, { type: "save" })
    expect(saving.status).toBe("saving")
    expect(saving.pending?.fail).toBe(false)
    expect(reduce(saving, { type: "save" })).toBe(saving)
    expect(reduce(saving, { type: "undo" })).toBe(saving)
    expect(reduce(saving, { type: "channel", value: "메일" })).toBe(saving)
    expect(reduce(saving, { type: "retryExample", value: true })).toBe(saving)
    expect(
      reduce(saving, { type: "toggle", topic: "댓글", enabled: true })
    ).toBe(saving)
  })

  it("실패 뒤 수정해도 재시도는 성공하고 정상 저장으로 바꿔도 수정값을 유지해요", () => {
    const armed = reduce(edited, { type: "retryExample", value: true })
    const saving = reduce(armed, { type: "save" })
    expect(saving.retryExample).toBe(true)
    const failed = reduce(saving, { type: "finish", request: saving.pending! })
    const revised = reduce(failed, {
      type: "toggle",
      topic: "댓글",
      enabled: true,
    })
    const retry = reduce(revised, { type: "save" })
    expect(retry.pending?.fail).toBe(false)
    expect(retry.pending?.settings).toBe(revised.draft)
    const normal = reduce(armed, { type: "retryExample", value: false })
    expect(normal.channel).toBe(edited.channel)
    expect(normal.draft).toBe(edited.draft)
    expect(reduce(normal, { type: "save" }).pending?.fail).toBe(false)
  })

  it("실패 후 같은 값으로 재시도하고 성공한 값을 새 기준으로 삼아요", () => {
    const armed = reduce(edited, { type: "retryExample", value: true })
    const saving = reduce(armed, { type: "save" })
    const failed = reduce(saving, { type: "finish", request: saving.pending! })
    expect(failed.status).toBe("error")
    expect(failed.saved).toBe(initial.saved)
    expect(failed.draft).toBe(edited.draft)
    expect(failed.retryExample).toBe(true)
    const retry = reduce(failed, { type: "save" })
    expect(retry.retryExample).toBe(true)
    expect(reduce(retry, { type: "finish", request: saving.pending! })).toBe(
      retry
    )
    const done = reduce(retry, { type: "finish", request: retry.pending! })
    expect(done.status).toBe("success")
    expect(done.retryExample).toBe(true)
    expect(done.saved).toBe(edited.draft)
    expect(countChanges(done)).toBe(0)
    const next = reduce(done, { type: "toggle", topic: "댓글", enabled: true })
    expect(reduce(next, { type: "save" }).pending?.fail).toBe(true)
    expect(reduce(next, { type: "undo" }).draft).toBe(edited.draft)
  })
})
