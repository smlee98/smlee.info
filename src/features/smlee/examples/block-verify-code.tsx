"use client"

import { useState } from "react"

import { VerifyCodeFlow } from "@/features/smlee/blocks/block-verify-code"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [expires, setExpires] = useState(() => Date.now() + 120000)
  const [code, setCode] = useState("031852")
  return (
    <div className="smlee-block-verify-code-example">
      <VerifyCodeFlow
        key={expires}
        recipient="ha•••@example.test"
        length={6}
        expiresAt={expires}
        onVerify={async (value) => {
          if (value !== code) throw Error()
        }}
        onResend={async () => {
          setCode("405971")
          return Date.now() + 180000
        }}
      />
      <div className="smlee-block-verify-code-note">
        <span>
          연습용 번호 <b>{code}</b>
        </span>
        <ActionButton variant="secondary" onClick={() => setExpires(0)}>
          코드 만료 확인
        </ActionButton>
      </div>
    </div>
  )
}
