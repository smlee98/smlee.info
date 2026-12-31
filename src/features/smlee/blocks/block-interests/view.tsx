"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Field } from "@/features/smlee/components/fieldset"

import type { InterestsFlowProps } from "./props"

import "./style.css"

export function InterestsFlow({
  topics,
  selected,
  onNext,
  onSkip,
}: InterestsFlowProps) {
  const [ids, setIds] = useState(selected)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const groups = [...new Set(topics.map((t) => t.group))]
  async function proceed() {
    if (pending) return
    setPending(true)
    setError("")
    try {
      await onNext(ids)
    } catch {
      setError("선택한 주제를 저장하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setPending(false)
    }
  }
  return (
    <section className="smlee-block-interests">
      <h2>어떤 이야기를 좋아하세요?</h2>
      <p className="smlee-muted">
        여러 개를 고를 수 있어요. 나중에 바꿔도 돼요.
      </p>
      {groups.map((group) => (
        <Field key={group} legend={group} disabled={pending}>
          <div className="smlee-block-interests-items">
            {topics
              .filter((t) => t.group === group)
              .map((t) => (
                <div
                  key={t.id}
                  className="smlee-block-interests-topic"
                  data-picked={ids.includes(t.id)}
                >
                  <Checkbox
                    label={t.name}
                    checked={ids.includes(t.id)}
                    onChange={(checked) =>
                      setIds((prev) =>
                        checked
                          ? [...prev, t.id]
                          : prev.filter((x) => x !== t.id)
                      )
                    }
                  />
                </div>
              ))}
          </div>
        </Field>
      ))}
      {error && (
        <p role="alert" className="smlee-error">
          {error}
        </p>
      )}
      <div className="smlee-row">
        <ActionButton variant="secondary" disabled={pending} onClick={onSkip}>
          건너뛰기
        </ActionButton>
        <Button
          label={ids.length + "개 주제로 계속하기"}
          onPress={proceed}
          disabled={!ids.length || pending}
        />
      </div>
    </section>
  )
}
