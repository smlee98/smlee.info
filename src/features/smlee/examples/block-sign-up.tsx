"use client"

import { useState } from "react"

import { SignUpFlow } from "@/features/smlee/blocks/block-sign-up"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example() {
  const [term, setTerm] = useState("")
  const [failed, setFailed] = useState(false)
  return (
    <div className="smlee-block-sign-up-example">
      <SignUpFlow
        terms={[
          { id: "service", label: "이용 약관", required: true },
          { id: "privacy", label: "개인정보 처리", required: true },
          { id: "news", label: "모임 소식 받기", required: false },
        ]}
        onRead={setTerm}
        onJoin={async () => {
          if (!failed) {
            setFailed(true)
            throw Error()
          }
        }}
      />
      <p>연습용 화면이에요. 실제 계정 정보는 입력하지 마세요.</p>
      {term && (
        <aside className="smlee-stack">
          <h3>독서 모임 약관</h3>
          <p>
            {term === "news"
              ? "새 책과 모임 일정을 메일로 받아요."
              : term === "privacy"
                ? "계정 확인을 위해 예시 이메일을 사용해요."
                : "서로의 독서 기록을 존중하고 모임 안에서만 공유해요."}
          </p>
          <ActionButton variant="secondary" onClick={() => setTerm("")}>
            닫기
          </ActionButton>
        </aside>
      )}
    </div>
  )
}
