"use client"

import { InputOTP } from "@/components/ui/input-otp"

export default function Example() {
  return (
    <label className="grid gap-2 text-sm">
      인증 코드
      <InputOTP
        aria-label="6자리 인증 코드"
        name="code"
        placeholder="000000"
        pattern="[0-9]{6}"
      />
    </label>
  )
}
