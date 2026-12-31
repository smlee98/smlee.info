"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Field } from "@/features/smlee/components/fieldset"
import { Input } from "@/features/smlee/components/input"
import { Dialog } from "@/features/smlee/components/modal"
import { Segment } from "@/features/smlee/components/segment"
import { Select } from "@/features/smlee/components/select"

import type { ConditionsFlowProps } from "./props"

import "./style.css"

type Rule = ConditionsFlowProps["saved"][number]["rules"][number]
export function ConditionsFlow({
  fields,
  saved,
  onApply,
  onSave,
  onDelete,
}: ConditionsFlowProps) {
  const [rules, setRules] = useState<Rule[]>([])
  const [match, setMatch] = useState("모두")
  const [name, setName] = useState("")
  const [active, setActive] = useState("")
  const [error, setError] = useState("")
  const [remove, setRemove] = useState("")
  const [busy, setBusy] = useState(false)
  const [applied, setApplied] = useState("")
  const field = (id: string) => fields.find((f) => f.id === id)
  function create(id: string) {
    const f = field(id)
    return {
      field: id,
      operator: f?.operators[0] ?? "",
      unit: f?.units[0] ?? "",
      value: "",
    }
  }
  const invalid = rules.map((r) =>
    !r.value.trim() || !r.operator || !field(r.field)
      ? "값과 비교 조건을 선택해 주세요."
      : r.unit && (!Number.isFinite(Number(r.value)) || Number(r.value) < 0)
        ? "0 이상의 수를 입력해 주세요."
        : ""
  )
  const valid = rules.length > 0 && !invalid.some(Boolean)
  const current = saved.find((s) => s.name === active)
  const changed =
    !!current &&
    (JSON.stringify(current.rules) !== JSON.stringify(rules) ||
      match !== current.match)
  function update(i: number, patch: Partial<Rule>) {
    setRules((prev) => prev.map((r, j) => (j === i ? { ...r, ...patch } : r)))
    setError("")
  }
  function choose(id: string) {
    const data = saved.find((s) => s.name === id)
    setActive(id)
    setName(id)
    setRules(data?.rules ?? [])
    setMatch(data?.match ?? "모두")
    setError("")
  }
  async function save() {
    if (!valid || busy || !name.trim()) return
    if (saved.some((s) => s.name === name.trim() && s.name !== active)) {
      setError("이미 쓰는 이름이에요. 다른 이름을 입력해 주세요.")
      return
    }
    setBusy(true)
    setError("")
    try {
      await onSave(name.trim(), rules, match)
      setActive(name.trim())
    } catch {
      setError("조건을 저장하지 못했어요. 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-conditions">
      <h2>기록 필터</h2>
      {saved.length > 0 && (
        <Segment
          label="저장한 필터"
          value={active}
          onChange={choose}
          options={saved.map((s) => ({
            id: s.name,
            label: s.name + (active === s.name && changed ? " · 수정 중" : ""),
          }))}
        />
      )}
      {rules.length > 1 && (
        <Select
          label="조건 조합"
          value={match}
          options={["모두", "하나 이상"].map((id) => ({
            id,
            label: id + " 충족",
          }))}
          onChange={setMatch}
        />
      )}
      {rules.map((r, i) => (
        <Field key={i} legend={"조건 " + (i + 1)}>
          <Select
            label="항목"
            value={r.field}
            options={fields.map((f) => ({ id: f.id, label: f.label }))}
            onChange={(id) => update(i, create(id))}
          />
          <Select
            label="기준"
            value={r.operator}
            options={(field(r.field)?.operators ?? []).map((id) => ({
              id,
              label: id,
            }))}
            onChange={(operator) => update(i, { operator })}
          />
          <Input
            label="값"
            value={r.value}
            onChange={(value) => update(i, { value })}
            error={invalid[i] || undefined}
          />
          {field(r.field)?.units.length ? (
            <Select
              label="단위"
              value={r.unit}
              options={(field(r.field)?.units ?? []).map((id) => ({
                id,
                label: id,
              }))}
              onChange={(unit) => update(i, { unit })}
            />
          ) : null}
          <ActionButton
            variant="secondary"
            onClick={() => setRules((prev) => prev.filter((_, n) => n !== i))}
          >
            제외
          </ActionButton>
        </Field>
      ))}
      <div className="smlee-row">
        <ActionButton
          variant="secondary"
          disabled={!fields.length}
          onClick={() => setRules((prev) => [...prev, create(fields[0].id)])}
        >
          조건 추가
        </ActionButton>
        <ActionButton
          disabled={!valid || busy}
          onClick={() => {
            onApply(rules, match)
            setApplied(rules.length + "개 조건을 적용했어요.")
          }}
        >
          적용
        </ActionButton>
      </div>
      {applied && <p role="status">{applied}</p>}
      <div className="smlee-block-conditions-name">
        <Input
          label="필터 이름"
          value={name}
          onChange={setName}
          error={error || undefined}
        />
        <ActionButton
          variant="secondary"
          disabled={!valid || busy || !name.trim()}
          onClick={() => void save()}
        >
          저장
        </ActionButton>
        {active && (
          <ActionButton variant="secondary" onClick={() => setRemove(active)}>
            삭제
          </ActionButton>
        )}
      </div>
      {remove && (
        <Dialog
          open
          destructive
          title={remove + " 필터를 삭제할까요?"}
          onClose={() => setRemove("")}
          onConfirm={async () => {
            await onDelete(remove)
            setActive("")
            setName("")
          }}
        >
          <p>현재 편집 중인 조건은 유지돼요.</p>
        </Dialog>
      )}
    </section>
  )
}
