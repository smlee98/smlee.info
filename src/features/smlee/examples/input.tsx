"use client"

import { useState } from "react"

import { Checkbox } from "@/features/smlee/components/checkbox"
import { Input } from "@/features/smlee/components/input"

export default function Example({ sample }: { sample: string }) {
  const group = sample === "input-group",
    area = sample === "text-area",
    field = sample === "text-field"
  const [value, setValue] = useState(
      group ? "봄호" : area ? "첫 장을 펼쳐 보세요." : ""
    ),
    [locked, setLocked] = useState(false)
  return (
    <div className="smlee-input-sample">
      <strong>독립 출판물 등록</strong>
      <Input
        value={value}
        onChange={setValue}
        label={
          group
            ? "공유 주소"
            : area
              ? "책 소개"
              : field
                ? "책 제목"
                : "지은이 이름"
        }
        multiline={area}
        prefix={group ? "책방/" : undefined}
        copyable={group}
        maxLength={area ? 120 : 30}
        readOnly={locked}
      />
      <Checkbox
        label="읽기 전용으로 보기"
        checked={locked}
        onChange={setLocked}
      />
      {field && (
        <p className="smlee-muted">표지에 표시할 제목을 적어 주세요.</p>
      )}
    </div>
  )
}
