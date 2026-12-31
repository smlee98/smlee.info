"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Checkbox } from "@/features/smlee/components/checkbox"
import { Dialog } from "@/features/smlee/components/modal"
import { SearchField } from "@/features/smlee/components/search-field"
import { Select } from "@/features/smlee/components/select"

import type { MembersFlowProps } from "./props"

import "./style.css"

export function MembersFlow({ members, roles, onUpdate }: MembersFlowProps) {
  const [query, setQuery] = useState("")
  const [chosen, setChosen] = useState<string[]>([])
  const [role, setRole] = useState(roles[0] ?? "")
  const [open, setOpen] = useState(false)
  const [notice, setNotice] = useState("")
  const matches = members.filter((m) =>
    m.name.toLowerCase().includes(query.trim().toLowerCase())
  )
  const selected = members.filter((m) => chosen.includes(m.id))
  async function apply() {
    if (!selected.length || selected.some((m) => m.locked)) return
    try {
      const failed = await onUpdate(
        selected.map((m) => m.id),
        role
      )
      setChosen(failed)
      setOpen(false)
      setNotice(
        failed.length
          ? failed.length + "명은 변경하지 못했어요. 권한을 확인해 주세요."
          : selected.length + "명의 역할을 바꿨어요."
      )
    } catch {
      setNotice("변경하지 못했어요. 잠시 뒤 다시 시도해 주세요.")
      throw Error()
    }
  }
  return (
    <section className="smlee-block-members">
      <h2>멤버 관리</h2>
      <SearchField
        label="멤버 이름"
        value={query}
        onChange={setQuery}
        onSearch={setQuery}
        count={matches.length}
      />
      <div>
        {matches.map((m) => (
          <div
            className="smlee-block-members-member"
            key={m.id}
            data-selected={chosen.includes(m.id)}
          >
            <Checkbox
              label={m.name}
              checked={chosen.includes(m.id)}
              disabled={m.locked}
              description={m.locked ? "역할 변경 불가" : undefined}
              onChange={(v) =>
                setChosen((prev) =>
                  v ? [...prev, m.id] : prev.filter((id) => id !== m.id)
                )
              }
            />
            <span>{m.role}</span>
          </div>
        ))}
        {!matches.length && <p>해당 이름의 멤버가 없어요.</p>}
      </div>
      {selected.length > 0 && (
        <div className="smlee-block-members-change">
          <p>
            {selected.length}명 선택{" "}
            {selected.length >
              matches.filter((m) => chosen.includes(m.id)).length &&
              "· 검색 결과 밖의 멤버 포함"}
          </p>
          <Select
            label="새 역할"
            options={roles.map((id) => ({ id, label: id }))}
            value={role}
            onChange={setRole}
          />
          <div className="smlee-row">
            <ActionButton variant="secondary" onClick={() => setChosen([])}>
              선택 해제
            </ActionButton>
            <ActionButton
              disabled={!role || selected.some((m) => m.locked)}
              onClick={() => {
                setNotice("")
                setOpen(true)
              }}
            >
              변경 확인
            </ActionButton>
          </div>
        </div>
      )}
      {notice && !open && <p role="status">{notice}</p>}
      {open && (
        <Dialog
          open
          title={selected.length + "명의 역할을 바꿀까요?"}
          onConfirm={apply}
          onClose={() => setOpen(false)}
        >
          {selected.map((m) => (
            <p key={m.id}>
              {m.name} · {m.role} → {role}
            </p>
          ))}
          {notice && (
            <p className="smlee-error" role="alert">
              {notice}
            </p>
          )}
        </Dialog>
      )}
    </section>
  )
}
