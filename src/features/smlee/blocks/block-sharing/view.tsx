"use client"

import { useState } from "react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { ComboBox } from "@/features/smlee/components/combo-box"
import { TextInput } from "@/features/smlee/components/input"
import { Select } from "@/features/smlee/components/select"

import type { SharingFlowProps } from "./props"

import "./style.css"

export function SharingFlow({
  resource,
  people,
  link,
  onGrant,
  onCopy,
}: SharingFlowProps) {
  const [query, setQuery] = useState("")
  const [chosen, setChosen] = useState("")
  const [role, setRole] = useState("열람자")
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [copyFailed, setCopyFailed] = useState(false)
  const person = people.find((p) => p.id === chosen)
  async function submit() {
    if (!person || busy) return
    setBusy(true)
    setNotice("")
    try {
      await onGrant(person.id, role)
      setNotice(person.name + "님에게 " + role + " 권한을 줬어요.")
      setChosen("")
      setQuery("")
    } catch {
      setNotice("권한을 변경하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  async function copy() {
    setCopyFailed(false)
    try {
      await onCopy(link)
      setNotice("링크를 복사했어요. 기존 권한이 유지돼요.")
    } catch {
      setCopyFailed(true)
      setNotice("링크를 직접 선택해 복사해 주세요.")
    }
  }
  return (
    <section className="smlee-block-sharing">
      <h2>{resource} 공유</h2>
      <div className="smlee-block-sharing-picker">
        <ComboBox
          label="함께 볼 사람"
          query={query}
          onQueryChange={setQuery}
          values={person ? [person.name] : []}
          options={people.map((p) => p.name)}
          onChange={(values) => {
            const selected = people.find((p) => p.name === values[0])
            setChosen(selected?.id ?? "")
            setRole(selected?.role || "열람자")
          }}
          pending={busy}
        />
        <Select
          label="접근 권한"
          options={["열람자", "편집자"].map((id) => ({ id, label: id }))}
          value={role}
          onChange={setRole}
        />
        <Button
          label={person?.role ? "권한 변경" : "초대하기"}
          onPress={submit}
          disabled={!person || busy || person.role === role}
        />
      </div>
      <h3>공유 중인 사람</h3>
      {people
        .filter((p) => p.role)
        .map((p) => (
          <div className="smlee-block-sharing-person" key={p.id}>
            <b>{p.name}</b>
            <span>{p.role}</span>
            <ActionButton
              variant="plain"
              onClick={() => {
                setChosen(p.id)
                setRole(p.role)
              }}
            >
              수정
            </ActionButton>
          </div>
        ))}
      <div className="smlee-block-sharing-link">
        <p>권한이 있는 사람만 열 수 있어요.</p>
        <ActionButton variant="secondary" onClick={() => void copy()}>
          링크 복사
        </ActionButton>
        {copyFailed && (
          <TextInput
            aria-label="공유 링크"
            readOnly
            value={link}
            onFocus={(e) => e.currentTarget.select()}
          />
        )}
      </div>
      {notice && <p role="status">{notice}</p>}
    </section>
  )
}
