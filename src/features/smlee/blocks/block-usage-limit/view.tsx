"use client"

import { useState } from "react"

import { Button } from "@/features/smlee/components/button"
import { Meter } from "@/features/smlee/components/meter"
import { NumberField } from "@/features/smlee/components/number-field"
import { Slider } from "@/features/smlee/components/slider"
import { Switch } from "@/features/smlee/components/switch"

import type { UsageLimitFlowProps } from "./props"

import "./style.css"

export function UsageLimitFlow({
  unit,
  used,
  limit,
  threshold,
  enabled,
  onSave,
}: UsageLimitFlowProps) {
  const [value, setValue] = useState(threshold)
  const [active, setActive] = useState(enabled)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const valid = Number.isFinite(value) && value > 0 && value <= limit
  const dirty = active !== enabled || value !== threshold
  async function save() {
    if (busy || !valid) return
    setBusy(true)
    setNotice("")
    try {
      await onSave(value, active)
      setNotice("알림 설정을 저장했어요.")
    } catch {
      setNotice("저장하지 못했어요. 입력한 기준으로 다시 시도해 주세요.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="smlee-block-usage-limit">
      <h2>사용량 알림</h2>
      <div className="smlee-block-usage-limit-amount">
        <strong>
          {used.toLocaleString("ko-KR")}
          {unit}
        </strong>
        <span>
          한도 {limit.toLocaleString("ko-KR")}
          {unit}
        </span>
      </div>
      {limit > 0 && (
        <Meter
          label="현재 사용량"
          value={used}
          limit={limit}
          unit={unit}
          warningAt={active && valid ? value : undefined}
        />
      )}
      <p role="status" className={used > limit ? "smlee-error" : "smlee-muted"}>
        {used > limit
          ? "한도를 " + (used - limit) + unit + " 초과했어요."
          : limit - used + unit + " 남았어요."}
      </p>
      <Switch
        label="사용량 알림 받기"
        checked={active}
        disabled={busy}
        onChange={async (v) => {
          setActive(v)
          setNotice("")
        }}
      />
      {active && limit > 0 && (
        <div className="smlee-block-usage-limit-limit">
          <Slider
            label="알림 기준"
            min={0}
            max={limit}
            step={1}
            value={Math.min(limit, Math.max(0, value))}
            onChange={(v) => {
              setValue(v)
              setNotice("")
            }}
            format={(n) => n + unit}
          />
          <NumberField
            label="기준 사용량"
            value={value}
            onChange={(v) => {
              setValue(v)
              setNotice("")
            }}
            unit={unit}
            min={0}
            max={limit}
            showStepper
          />
          {valid && (
            <p>
              {used >= value
                ? "이미 알림 기준에 도달했어요."
                : value - used + unit + " 더 사용하면 알림을 보내요."}
            </p>
          )}
        </div>
      )}
      {!valid && (
        <p className="smlee-error" role="alert">
          기준을 0보다 크게, 한도 이하로 정해 주세요.
        </p>
      )}
      <Button
        label="알림 설정 저장"
        onPress={save}
        disabled={!valid || busy || !dirty}
      />
      {notice && <p role="status">{notice}</p>}
    </section>
  )
}
