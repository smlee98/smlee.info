import { describe, expect, it } from "vitest"

import {
  restoreSentence,
  reviseSentence,
} from "@/features/system/blocks/draft-review"

describe("sentence review", () => {
  it("does not undo an identical sentence typed in another location", () => {
    const edit = { before: "이전.", after: "새 문장." }
    expect(
      restoreSentence("인사. 새 문장. 새로 쓴 내용.", "인사. ", edit)
    ).toBe("인사. 이전. 새로 쓴 내용.")
    expect(
      restoreSentence("인사. 직접 고친 문장. 새 문장.", "인사. ", edit)
    ).toBeNull()
  })
  it("edits exactly one sentence and keeps unrelated edits including literal dollar signs", () => {
    const change = { before: "수정 전.", after: "$& 수정 후." }
    const next = reviseSentence("메모. 수정 전. 추가한 문장.", change)
    expect(next).toBe("메모. $& 수정 후. 추가한 문장.")
    expect(reviseSentence("직접 고친 문장.", change)).toBeNull()
    expect(reviseSentence("수정 전. 수정 전.", change)).toBeNull()
  })
})
