"use client"

import { useState } from "react"

import { InputOTP } from "@/features/smlee/components/input-otp"

export default function Example() {
  const [value, setValue] = useState(""),
    [error, setError] = useState(""),
    [passed, setPassed] = useState(false)
  return (
    <div className="smlee-input-otp-entry">
      <strong>공방 출입 확인</strong>
      <p>
        임시 출입 코드 <b>031 678</b>을 입력해 주세요.
      </p>
      <InputOTP
        value={value}
        length={6}
        error={error}
        onChange={(code) => {
          setValue(code)
          setError("")
          setPassed(false)
        }}
        onComplete={(code) => {
          if (code === "031678") setPassed(true)
          else setError("코드가 달라요. 마지막 자리까지 확인해 주세요.")
        }}
      />
      {passed && (
        <output>오후 2시 예약을 확인했어요. 2층 작업실로 오세요.</output>
      )}
    </div>
  )
}
