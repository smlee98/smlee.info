import { expect, it } from "vitest"

import {
  decodeDraft,
  encodeDraft,
  settings,
} from "@/features/playground/catalog"
import { groupComponents } from "@/features/system/data/groups"
import { patterns } from "@/features/system/data/showcase"
import { detailPath } from "@/features/system/navigation/detail-path"

import { highlightRange, normalize, searchItems } from "./search"

it("matches Korean initials, synonyms and a single typo without widening literal hits", () => {
  const find = (term: string) =>
    groupComponents([], "", term).flatMap((group) =>
      group.items.map((i) => i.slug)
    )
  expect(find("ㅈㅈ ㅂㅌ")).toContain("button")
  expect(find("단추")).toContain("button")
  expect(find("butotn")).toEqual(["button"])
  expect(find("buton")).toEqual(["button"])
  expect(find("butxon")).toEqual(["button"])
  expect(find("bxtxn")).toEqual([])
  expect(find("체크박스".normalize("NFD"))).toContain("checkbox")
  expect(find("탭")).not.toContain("table")
  const blocks = (q: string) =>
    searchItems(patterns.blocks, normalize(q), (item) => [
      item.description,
      item.keywords,
      item.group,
    ])
  expect(blocks("login").some((i) => i.slug === "block-sign-in")).toBe(true)
  expect(blocks("ㅎㄷㅂㅅ").some((i) => i.slug === "block-analytics")).toBe(
    true
  )
})
it("maps highlights back to visible text including separators", () => {
  expect(highlightRange("저장 버튼", "ㅂㅌ")).toEqual([3, 5])
  expect(highlightRange("회원 가입", "signup")).toEqual([0, 5])
  expect(highlightRange("Number Roll", "numberroll")).toEqual([0, 11])
  expect(highlightRange("태그", "")).toBeUndefined()
})
it("keeps the document route, validates shared values and never serializes typed copy", () => {
  expect(detailPath("components", "copy-button")).toBe(
    "/components/copy-button"
  )
  expect(encodeDraft("copy-button", { text: "개인 문구" })).toBe("")
  expect(encodeDraft("text-flip", { words: "private", interval: "3" })).toBe(
    "1.text-flip.interval-2"
  )
  const number = settings("number-roll", { count: "-350", step: "10" })
  expect(
    decodeDraft("number-roll", encodeDraft("number-roll", number))
  ).toEqual(number)
  expect(
    decodeDraft("number-roll", "1.number-roll.count-99999999.step-9")
  ).toMatchObject({ count: "999999", step: "1" })
  expect(decodeDraft("number-roll", "1.text-flip.count-20")).toEqual({})
})
