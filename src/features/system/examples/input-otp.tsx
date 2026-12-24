"use client"

import { useState } from "react"

import { InputOTP } from "@/components/ui/input-otp"

export default function Example({
  length = 6,
  disabled = false,
}: { length?: 6 | 4; disabled?: boolean } = {}) {
  const [code, setCode] = useState("")
  return (
    <label className="grid gap-2 text-sm">
      인증 코드
      <InputOTP
        aria-label={length + "자리 인증 코드"}
        disabled={disabled}
        value={code.slice(0, length)}
        onChange={setCode}
        maxLength={length}
        name="code"
        placeholder={"0".repeat(length)}
        pattern={"[0-9]{" + length + "}"}
      />
    </label>
  )
}
