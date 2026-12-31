"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Field } from "@/features/smlee/components/fieldset"
import { Segment } from "@/features/smlee/components/segment"
import { Switch } from "@/features/smlee/components/switch"

import type { NotificationsFlowProps } from "./props"

import "./style.css"

export function NotificationsFlow({
  channels,
  preferences,
  onSave,
}: NotificationsFlowProps) {
  const [draft, setDraft] = useState(preferences)
  const [active, setActive] = useState(channels[0]?.id ?? "")
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const topics = [
    ...new Set(
      Object.keys(preferences)
        .map((key) => key.split(".").slice(1).join("."))
        .filter(Boolean)
    ),
  ]
  const changed = Object.keys(draft).filter(
    (k) => draft[k] !== preferences[k]
  ).length
  async function save() {
    if (busy || !changed) return
    setBusy(true)
    setNotice("")
    try {
      await onSave(draft)
      setNotice("알림 설정을 저장했어요.")
    } catch {
      setNotice("저장하지 못했어요. 변경한 설정을 다시 저장해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-notifications">
      <h2>받을 알림</h2>
      <div className="smlee-block-notifications-channels">
        <Segment
          label="알림 채널"
          options={channels.map((c) => ({ id: c.id, label: c.title }))}
          value={active}
          onChange={setActive}
          equalWidth
        />
      </div>
      <div className="smlee-block-notifications-options">
        {channels.map((c) => (
          <Field key={c.id} data-active={c.id === active} legend={c.title}>
            {topics.map((topic) => {
              const key = c.id + "." + topic
              return (
                key in draft && (
                  <div className="smlee-block-notifications-setting" key={key}>
                    <Switch
                      label={topic + " · " + c.title}
                      checked={draft[key]}
                      disabled={busy}
                      onChange={async (value) => {
                        setDraft((prev) => ({ ...prev, [key]: value }))
                        setNotice("")
                      }}
                    />
                    {draft[key] !== preferences[key] && (
                      <small>
                        저장 전 {preferences[key] ? "켜짐" : "꺼짐"}
                      </small>
                    )}
                  </div>
                )
              )
            })}
          </Field>
        ))}
      </div>
      <div className="smlee-row">
        <span className="smlee-muted">{changed}개 변경</span>
        <ActionButton
          variant="secondary"
          disabled={!changed || busy}
          onClick={() => {
            setDraft(preferences)
            setNotice("")
          }}
        >
          되돌리기
        </ActionButton>
        <Button label="설정 저장" onPress={save} disabled={busy || !changed} />
      </div>
      {notice && (
        <p className={changed ? "smlee-error" : ""} role="status">
          {notice}
        </p>
      )}
    </section>
  )
}
