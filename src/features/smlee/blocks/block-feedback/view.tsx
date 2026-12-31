"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextAreaControl } from "@/features/smlee/components/input"
import { Rating } from "@/features/smlee/components/rating"

import type { FeedbackFlowProps } from "./props"

import "./style.css"

export function FeedbackFlow({
  subject,
  onSubmit,
  maxLength,
}: FeedbackFlowProps) {
  const [score, setScore] = useState(0)
  const [comment, setComment] = useState("")
  const [expanded, setExpanded] = useState(false)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)
  const tooLong = comment.length > maxLength
  async function send() {
    if (!score || tooLong || pending) return
    setPending(true)
    setError("")
    try {
      await onSubmit(score, comment.trim())
      setDone(true)
    } catch {
      setError("의견을 보내지 못했어요. 별점과 내용은 그대로 남아 있어요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-feedback">
      <h2>{subject}은 어땠나요?</h2>
      {done ? (
        <p role="status">
          {score}점으로 평가했어요.{" "}
          {comment.trim() && "작성한 의견도 함께 보냈어요."}
        </p>
      ) : (
        <>
          <Rating
            label="사용 경험"
            value={score}
            onChange={(v) => {
              if (!pending) {
                setScore(v)
                setError("")
              }
            }}
            labels={[
              "불편했어요",
              "아쉬웠어요",
              "괜찮았어요",
              "좋았어요",
              "아주 좋았어요",
            ]}
          />
          <ActionButton
            variant="plain"
            className="smlee-block-feedback-add"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? "의견란 접기" : "의견도 남기기"}
          </ActionButton>
          {expanded && (
            <Label className="smlee-stack">
              의견
              <TextAreaControl
                readOnly={pending}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="기억에 남는 점을 알려 주세요."
                aria-invalid={tooLong}
              />
              <span
                className={
                  tooLong ? "smlee-error" : "smlee-caption smlee-muted"
                }
              >
                {comment.length} / {maxLength}자{" "}
                {tooLong && "· 글자 수를 줄여 주세요."}
              </span>
            </Label>
          )}
          {error && (
            <p className="smlee-error" role="alert">
              {error}
            </p>
          )}
          <Button
            label={pending ? "보내는 중" : "평가 보내기"}
            disabled={pending || !score || tooLong}
            onPress={send}
          />
        </>
      )}
    </section>
  )
}
