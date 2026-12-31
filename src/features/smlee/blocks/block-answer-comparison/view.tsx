"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Segment } from "@/features/smlee/components/segment"

import type { AnswerComparisonFlowProps } from "./props"

import "./style.css"

export function AnswerComparisonFlow({
  question,
  answers,
  selected,
  onSelect,
  onConfirm,
}: AnswerComparisonFlowProps) {
  const [active, setActive] = useState(answers[0]?.id ?? "")
  const [full, setFull] = useState(false)
  const items = answers.flatMap((a) =>
    a.sentences.map((body, n) => ({ id: a.id + "-" + n, body }))
  )
  const selection = selected
    .map((id) => items.find((i) => i.id === id))
    .filter((x) => !!x)
  function toggle(id: string, checked: boolean) {
    onSelect(checked ? [...selected, id] : selected.filter((x) => x !== id))
  }
  return (
    <section className="smlee-block-answer-comparison">
      <h2>{question}</h2>
      <div className="smlee-row">
        <ActionButton
          variant="secondary"
          aria-pressed={full}
          onClick={() => setFull((v) => !v)}
        >
          {full ? "문장별로 고르기" : "답변 전체 고르기"}
        </ActionButton>
        <span>{selection.length}개 문장 선택</span>
      </div>
      <div className="smlee-block-answer-comparison-switch">
        <Segment
          label="답변 보기"
          value={active}
          onChange={setActive}
          options={answers.map((a, i) => ({
            id: a.id,
            label: "답변 " + (i + 1),
          }))}
        />
      </div>
      <div className="smlee-block-answer-comparison-answers">
        {answers.map((a, i) => (
          <section key={a.id} data-active={a.id === active}>
            <h3>답변 {i + 1}</h3>
            {!a.sentences.length ? (
              <p className="smlee-muted">아직 답변이 없어요.</p>
            ) : full ? (
              <>
                <p>{a.sentences.join(" ")}</p>
                <ActionButton
                  variant="secondary"
                  onClick={() =>
                    onSelect(a.sentences.map((_, n) => a.id + "-" + n))
                  }
                >
                  이 답변 선택
                </ActionButton>
              </>
            ) : (
              a.sentences.map((body, n) => {
                const id = a.id + "-" + n
                return (
                  <div
                    key={id}
                    className="smlee-block-answer-comparison-sentence"
                    data-selected={selected.includes(id)}
                  >
                    <Checkbox
                      label={body}
                      checked={selected.includes(id)}
                      onChange={(v) => toggle(id, v)}
                    />
                    {selected.includes(id) && (
                      <span>{selected.indexOf(id) + 1}</span>
                    )}
                  </div>
                )
              })
            )}
          </section>
        ))}
      </div>
      {selection.length > 0 && (
        <div className="smlee-block-answer-comparison-result">
          <h3>선택한 문장</h3>
          <p>{selection.map((s) => s.body).join(" ")}</p>
          <Button
            label="선택한 문장 사용"
            onPress={() => onConfirm(selected)}
          />
        </div>
      )}
    </section>
  )
}
