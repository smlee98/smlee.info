"use client"

import { useState } from "react"

import { SignInFlow } from "@/features/smlee/blocks/block-sign-in"

export default function Example({ sample }: { sample: string }) {
  const [expired, setExpired] = useState(true)
  const [changed, setChanged] = useState(false)
  return (
    <div className="smlee-block-sign-in-example">
      <SignInFlow
        destination={
          sample === "block-reset-password" ? "사진 일기 복구" : "여행기 편집"
        }
        onSignIn={async () => {
          if (sample === "block-reset-password" && !changed) throw Error()
        }}
        onReset={async () => {}}
        onReplace={async () => {
          if (expired) {
            setExpired(false)
            throw Error()
          }
          setChanged(true)
        }}
      />
      <p>연습용 화면이에요. 실제 계정 정보는 입력하지 마세요.</p>
    </div>
  )
}
