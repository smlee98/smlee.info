"use client"

import { useEffect, useState } from "react"

import { InputOTP } from "@/components/ui/input-otp"

export default function Example({
  length = 6,
  disabled = false,
}: { length?: 6 | 4; disabled?: boolean } = {}) {
  const [code, setCode] = useState("")
  const [left, setLeft] = useState(180)
  useEffect(() => {
    if (disabled || left === 0) return
    const t = setTimeout(() => setLeft(left - 1), 1000)
    return () => clearTimeout(t)
  }, [disabled, left])
  return (
    <div className="grid gap-2 text-[15px]">
      <div className="flex gap-1" aria-hidden>
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            className="h-1 flex-1 rounded-full"
            style={{
              background:
                i < code.length
                  ? "var(--ui-action,var(--primary))"
                  : "var(--muted)",
            }}
          />
        ))}
      </div>
      <label className="grid gap-2">
        {code.length === length ? "인증 코드 입력 완료" : "인증 코드"}
        <InputOTP
          aria-label={length + "자리 인증 코드"}
          disabled={disabled || !left}
          className="[&_[data-slot=input-otp-slot]]:h-11 [&_[data-slot=input-otp-slot]]:text-lg"
          value={code.slice(0, length)}
          onChange={setCode}
          maxLength={length}
          name="code"
          placeholder={"0".repeat(length)}
          pattern={"[0-9]{" + length + "}"}
        />
      </label>
      <div className="flex items-center justify-between text-[13px] text-muted-foreground">
        <span className="tabular-nums">
          {left
            ? Math.floor(left / 60) +
              ":" +
              String(left % 60).padStart(2, "0") +
              " 남음"
            : "인증 코드가 만료됐어요."}
        </span>
        <button
          type="button"
          className="min-h-11 font-medium text-foreground"
          onClick={() => {
            setLeft(180)
            setCode("")
          }}
          disabled={disabled}
        >
          다시 받기
        </button>
      </div>
    </div>
  )
}
