"use client"

import { useRef, useState } from "react"
import { Check } from "lucide-react"

import { ActionButton, Button } from "@/features/smlee/components/button"
import { Input } from "@/features/smlee/components/input"
import { Select } from "@/features/smlee/components/select"
import { Stepper } from "@/features/smlee/components/stepper"

import type { CreateWorkspaceFlowProps } from "./props"

import "./style.css"

type Guest = { email: string; role: string }
export function CreateWorkspaceFlow({
  onCheck,
  onCreate,
  onInvite,
}: CreateWorkspaceFlowProps) {
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [checked, setChecked] = useState("")
  const [id, setId] = useState("")
  const [email, setEmail] = useState("")
  const [role, setRole] = useState("열람자")
  const [guests, setGuests] = useState<Guest[]>([])
  const [sent, setSent] = useState<string[]>([])
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const request = useRef(0)
  const [checking, setChecking] = useState(false)
  async function verify(value: string) {
    setSlug(value)
    setChecked("")
    setError("")
    const n = ++request.current
    if (!/^[a-z0-9-]{3,32}$/.test(value)) {
      setChecking(false)
      return
    }
    setChecking(true)
    try {
      const available = await onCheck(value)
      if (n === request.current) {
        setChecked(available ? value : "")
        if (!available) setError("이미 쓰는 주소예요. 뒤에 숫자를 붙여 보세요.")
      }
    } catch {
      if (n === request.current)
        setError("주소를 확인하지 못했어요. 다시 입력해 주세요.")
    } finally {
      if (n === request.current) setChecking(false)
    }
  }
  async function create() {
    if (!name.trim() || checked !== slug || !slug || busy) return
    setBusy(true)
    try {
      setId(await onCreate(name.trim(), slug))
      setError("")
    } catch {
      setError("작업실을 만들지 못했어요. 주소를 다시 확인해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  function add() {
    const value = email.trim().toLowerCase()
    if (
      !/^[^ @]+@[^ @]+[.][^ @]+$/.test(value) ||
      guests.some((g) => g.email === value)
    ) {
      setError("새 이메일 주소를 입력해 주세요.")
      return
    }
    setGuests((prev) => [...prev, { email: value, role }])
    setEmail("")
    setError("")
  }
  async function invite() {
    const pending = guests.filter((g) => !sent.includes(g.email))
    if (!pending.length || busy) return
    setBusy(true)
    try {
      const failed = await onInvite(id, pending)
      setSent((prev) => [
        ...prev,
        ...pending.filter((g) => !failed.includes(g.email)).map((g) => g.email),
      ])
      setError(
        failed.length ? failed.length + "명에게 초대장을 보내지 못했어요." : ""
      )
      setDone(!failed.length)
    } catch {
      setError("초대 요청을 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-create-workspace">
      <header>
        <Stepper
          readOnly
          current={id ? "invite" : "create"}
          steps={[
            { id: "create", label: "작업실 정보", valid: !!id },
            { id: "invite", label: "팀원 초대", valid: done },
          ]}
        />
        <h2>{id ? (done ? name : "팀원 초대하기") : "작업실 만들기"}</h2>
      </header>
      {!id ? (
        <>
          <Input
            label="팀 이름"
            value={name}
            onChange={(v) => {
              setName(v)
              if (!slug && /^[a-z0-9-]{3,32}$/i.test(v))
                void verify(v.toLowerCase())
            }}
            readOnly={busy}
          />
          <Input
            label="작업실 주소"
            value={slug}
            onChange={(v) => void verify(v)}
            readOnly={busy}
            error={error || undefined}
          />
          <p
            className="smlee-block-create-workspace-status"
            role="status"
            data-valid={!!checked}
          >
            {checking ? (
              "주소 확인 중"
            ) : checked ? (
              <>
                <Check size={16} aria-hidden />
                사용할 수 있는 주소예요.
              </>
            ) : (
              "영문 소문자와 숫자, 붙임표로 3~32자를 입력해 주세요."
            )}
          </p>
          <Button
            label="작업실 만들기"
            onPress={create}
            disabled={!name.trim() || !checked || busy}
          />
        </>
      ) : (
        <>
          <p className="smlee-block-create-workspace-address">
            <b>{name}</b>
            <span>{slug}</span>
          </p>
          {done ? (
            <p role="status">
              {sent.length
                ? sent.length + "명에게 초대장을 보냈어요."
                : "혼자 먼저 시작해요."}
            </p>
          ) : (
            <>
              <div className="smlee-block-create-workspace-invite">
                <Input
                  label="초대할 이메일"
                  value={email}
                  onChange={setEmail}
                  readOnly={busy}
                />
                <div className="smlee-block-create-workspace-role">
                  <span>역할</span>
                  <Select
                    label="역할"
                    options={["열람자", "편집자"].map((v) => ({
                      id: v,
                      label: v,
                    }))}
                    value={role}
                    onChange={setRole}
                  />
                </div>
                <ActionButton variant="secondary" disabled={busy} onClick={add}>
                  추가
                </ActionButton>
              </div>
              {error && (
                <p role="alert" className="smlee-error">
                  {error}
                </p>
              )}
              <div className="smlee-block-create-workspace-footer">
                <Button
                  label={sent.length ? "남은 초대 보내기" : "초대 보내기"}
                  disabled={busy || !guests.length}
                  onPress={invite}
                />
                <ActionButton
                  variant="secondary"
                  disabled={busy}
                  onClick={() => setDone(true)}
                >
                  건너뛰기
                </ActionButton>
              </div>
            </>
          )}
          {guests.map((g) => (
            <div className="smlee-block-create-workspace-guest" key={g.email}>
              <span>{g.email}</span>
              <b>{g.role}</b>
              {sent.includes(g.email) ? (
                <span>초대함</span>
              ) : (
                !done && (
                  <ActionButton
                    variant="plain"
                    disabled={busy}
                    onClick={() =>
                      setGuests((prev) =>
                        prev.filter((x) => x.email !== g.email)
                      )
                    }
                  >
                    제외
                  </ActionButton>
                )
              )}
            </div>
          ))}
        </>
      )}
    </section>
  )
}
