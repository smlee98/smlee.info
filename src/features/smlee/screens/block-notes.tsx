"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import {
  CardDescription,
  CardFooter,
  CardRoot,
  CardTitle,
} from "@/features/smlee/components/card"
import { RichTextEditor } from "@/features/smlee/components/rich-text-editor"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/features/smlee/components/select"

import "./screens.css"

const initial = ["해안선을 따라 걸어요.", "해안선을 따라 등대까지 걸어요."]
export default function Notes({ sample }: { sample: string }) {
  const [versions, save] = useState(initial)
  const [text, edit] = useState(initial[1])
  const [index, pick] = useState(0)
  const [conflict, warn] = useState(sample === "block-save-conflict")
  const [history, show] = useState(sample === "block-history")
  const [before, undo] = useState("")
  const remote = "오른쪽 해안선을 따라 등대까지 걸어요."
  function restore(v: string) {
    undo(text)
    edit(v)
    warn(false)
  }
  return (
    <div className="smlee-stack">
      <div className="smlee-row">
        <b className="smlee-title">산책 안내문</b>
        <ActionButton
          variant="secondary"
          aria-expanded={history}
          onClick={() => show(!history)}
        >
          변경 이력 {versions.length}
        </ActionButton>
      </div>
      <RichTextEditor label="안내문 편집" value={text} onChange={edit} />
      {history && (
        <CardRoot className="smlee-paper">
          <NativeSelect
            aria-label="이전 원고"

            value={index}
            onChange={(e) => pick(Number(e.target.value))}
          >
            {versions.map((v, i) => (
              <NativeSelectOption key={i} value={i}>
                저장본 {i + 1}
              </NativeSelectOption>
            ))}
          </NativeSelect>
          <CardDescription>{versions[index]}</CardDescription>
          <ActionButton
            variant="secondary"
            onClick={() => restore(versions[index])}
          >
            이 내용 복원
          </ActionButton>
        </CardRoot>
      )}
      {conflict ? (
        <CardRoot className="smlee-paper" role="alert">
          <CardTitle>
            <strong>다른 편집자가 먼저 저장했어요</strong>
          </CardTitle>
          <CardDescription>{remote}</CardDescription>
          <CardFooter className="smlee-row">
            <ActionButton variant="secondary" onClick={() => restore(remote)}>
              새 저장본 가져오기
            </ActionButton>
            <ActionButton
              onClick={() => {
                save([...versions, remote, text])
                warn(false)
              }}
            >
              두 버전 모두 남기기
            </ActionButton>
          </CardFooter>
        </CardRoot>
      ) : (
        <div className="smlee-row">
          <ActionButton
            disabled={!text.trim() || versions.at(-1) === text}
            onClick={() => save([...versions, text])}
          >
            저장
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => warn(true)}>
            다른 편집자 변경 불러오기
          </ActionButton>
          {before && (
            <ActionButton
              variant="plain"
              type="button"
              onClick={() => {
                edit(before)
                undo("")
              }}
            >
              복원 취소
            </ActionButton>
          )}
        </div>
      )}
    </div>
  )
}
