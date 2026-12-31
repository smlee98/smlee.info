"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import {
  CardContent,
  CardHeader,
  CardRoot,
} from "@/features/smlee/components/card"

import type { DraftReviewFlowProps } from "./props"

import "./style.css"

export function DraftReviewFlow({
  text,
  revision,
  changes,
  onReview,
  onUndo,
}: DraftReviewFlowProps) {
  const [decisions, setDecisions] = useState<{ id: string; accept: boolean }[]>(
    []
  )
  const [active, setActive] = useState(0)
  const current = changes[active]
  const chosen = decisions.find((d) => d.id === current?.id)
  const usable = changes.filter(
    (c) =>
      c.revision === revision &&
      c.start >= 0 &&
      c.end <= text.length &&
      c.end > c.start
  )
  const accepted = usable
    .filter((c) => decisions.some((d) => d.id === c.id && d.accept))
    .sort((a, b) => b.start - a.start)
  const merged = accepted.reduce(
    (value, c) => value.slice(0, c.start) + c.replacement + value.slice(c.end),
    text
  )
  const available =
    current &&
    usable.includes(current) &&
    !accepted.some(
      (p) =>
        p.id !== current.id && p.start < current.end && p.end > current.start
    )
  function choose(accept: boolean) {
    if (!current || chosen || !available) return
    setDecisions((prev) => [...prev, { id: current.id, accept }])
    onReview(current.id, accept)
    const next = changes.findIndex(
      (c) => c.id !== current.id && !decisions.some((d) => d.id === c.id)
    )
    if (next >= 0) setActive(next)
  }
  function undo() {
    const last = decisions.at(-1)
    if (!last) return
    setDecisions((prev) => prev.slice(0, -1))
    setActive(changes.findIndex((c) => c.id === last.id))
    onUndo()
  }
  return (
    <section className="smlee-block-draft-review">
      <h2>초안 검토</h2>
      {current ? (
        <>
          <div className="smlee-row">
            <ActionButton
              variant="secondary"
              disabled={active === 0}
              onClick={() => setActive((v) => v - 1)}
            >
              이전 제안
            </ActionButton>
            <span>
              {active + 1} / {changes.length}
            </span>
            <ActionButton
              variant="secondary"
              disabled={active === changes.length - 1}
              onClick={() => setActive((v) => v + 1)}
            >
              다음 제안
            </ActionButton>
          </div>
          <div className="smlee-block-draft-review-diff">
            <section>
              <h3>원문</h3>
              <p>
                {text.slice(0, current.start)}
                <del>{text.slice(current.start, current.end)}</del>
                {text.slice(current.end)}
              </p>
            </section>
            <section>
              <h3>제안</h3>
              <p>
                {text.slice(0, current.start)}
                <ins>{current.replacement}</ins>
                {text.slice(current.end)}
              </p>
            </section>
          </div>
          {!available && (
            <p className="smlee-error" role="alert">
              원문이 바뀌었어요. 변경된 구절을 다시 확인해 주세요.
            </p>
          )}
          <div className="smlee-row">
            <ActionButton
              variant="secondary"
              disabled={!!chosen || !available}
              onClick={() => choose(false)}
            >
              거절
            </ActionButton>
            <ActionButton
              disabled={!!chosen || !available}
              onClick={() => choose(true)}
            >
              적용
            </ActionButton>
            <ActionButton
              variant="secondary"
              disabled={!decisions.length}
              onClick={undo}
            >
              실행 취소
            </ActionButton>
          </div>
          <p role="status">
            {chosen
              ? chosen.accept
                ? "반영한 제안이에요."
                : "거절한 제안이에요."
              : "검토할 제안이에요."}
          </p>
        </>
      ) : (
        <p>검토할 제안이 없어요.</p>
      )}
      <CardRoot surface="inset" className="smlee-block-draft-review-result">
        <CardHeader>
          <h3>반영한 초안</h3>
        </CardHeader>
        <CardContent>
          <p>{merged}</p>
        </CardContent>
      </CardRoot>
    </section>
  )
}
