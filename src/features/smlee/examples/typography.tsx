"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"
import { Kbd } from "@/features/smlee/primitives/kbd"

export default function Typography({ sample }: { sample: string }) {
  const [wide, expand] = useState(false)
  const [pressed, key] = useState("")
  const full = "윤슬섬_도착지에서_바라본_해솔항_여름_최종_인쇄용_0428.pdf"
  if (sample === "middle-truncation")
    return (
      <div className="smlee-stack">
        <span className="smlee-label">인쇄할 문서</span>
        <ActionButton
          variant="secondary"
          style={{ justifyContent: "start", maxWidth: "100%" }}
          aria-label={full}
          aria-expanded={wide}
          onClick={() => expand(!wide)}
        >
          {wide ? (
            full
          ) : (
            <>
              <span
                style={{
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                }}
              >
                {full.slice(0, -8)}
              </span>
              <span>{full.slice(-8)}</span>
            </>
          )}
        </ActionButton>
        <p className="smlee-caption">
          문서명을 누르면 전체 이름을 확인할 수 있어요.
        </p>
      </div>
    )
  if (sample === "kbd")
    return (
      <div className="smlee-stack">
        <Label>
          단축키 연습
          <TextInput
            placeholder="여기를 누르고 단축키를 입력해 보세요"
            onKeyDown={(e) => {
              if (e.key === "Tab") return
              e.preventDefault()
              key(
                [
                  e.ctrlKey && "Ctrl",
                  e.altKey && "Alt",
                  e.shiftKey && "Shift",
                  e.metaKey && "Meta",
                  !["Control", "Alt", "Shift", "Meta"].includes(e.key) &&
                    e.code.replace("Key", ""),
                ]
                  .filter(Boolean)
                  .join(" + ")
              )
            }}
          />
        </Label>
        <Kbd className="smlee-title">{pressed || "Ctrl + K"}</Kbd>
      </div>
    )
  return (
    <div className="smlee-stack">
      <span className="smlee-caption">5월 16일 토요일 · 2인</span>
      <strong
        style={{
          fontSize: "clamp(32px,8cqi,48px)",
          letterSpacing: "-.034em",
          fontWeight: 780,
        }}
      >
        해솔항에서 윤슬섬까지
      </strong>
      <h3 className="smlee-title">출항 12:30　도착 13:15</h3>
      <p>승선권과 신분증을 미리 준비해 주세요.</p>
      <span className="smlee-label">결제 금액　49,000원</span>
    </div>
  )
}
