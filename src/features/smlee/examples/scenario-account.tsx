"use client"

import { useState } from "react"

import { SignInFlow } from "@/features/smlee/blocks/block-sign-in"
import { SignUpFlow } from "@/features/smlee/blocks/block-sign-up"
import { ActionButton } from "@/features/smlee/components/button"

export default function Account() {
  const [create, set] = useState(false)
  const [notice, tell] = useState("")
  return (
    <div className="smlee-stack">
      <div className="smlee-row">
        {["로그인", "회원가입"].map((v, i) => (
          <ActionButton
            variant="secondary"
            key={v}
            aria-pressed={create === Boolean(i)}
            onClick={() => {
              set(Boolean(i))
              tell("")
            }}
          >
            {v}
          </ActionButton>
        ))}
      </div>
      <p className="smlee-caption">
        연습용 계정으로 진행해 주세요. 실제 계정은 만들지 않아요.
      </p>
      {create ? (
        <SignUpFlow
          terms={[{ id: "use", label: "이용 약관", required: true }]}
          onRead={() => tell("이 예제의 입력값은 외부로 전송하지 않아요.")}
          onJoin={async () => tell("가입을 마쳤어요.")}
        />
      ) : (
        <SignInFlow
          destination="여행 기록"
          onSignIn={async () => tell("여행 기록을 열었어요.")}
          onReset={async () => tell("새 비밀번호를 입력해 주세요.")}
          onReplace={async () => tell("비밀번호 변경을 마쳤어요.")}
        />
      )}
      <p role="status">{notice}</p>
    </div>
  )
}
