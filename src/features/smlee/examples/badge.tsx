"use client"

import { useState } from "react"
import { Bell } from "lucide-react"

import { Badge } from "@/features/smlee/components/badge"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example({ sample }: { sample: string }) {
  const [n, set] = useState(9)
  return (
    <div className="smlee-row">
      {sample === "chip" ? (
        <>
          {["검토 중", "완료"].slice(0, n ? 2 : 1).map((x, i) => (
            <ActionButton
              variant="secondary"
              key={x}
              onClick={() => set(i ? 0 : 9)}
            >
              <Badge label="상태" tone={i ? "success" : "warning"} value={x} />
              {i ? "제거" : "모두 보기"}
            </ActionButton>
          ))}
        </>
      ) : (
        <>
          <ActionButton
            variant="icon"
            style={{
              position: "relative",
              width: 66,
              justifyContent: "flex-start",
              paddingLeft: 8,
            }}
            aria-label={"대여 신청 " + n + "건 읽기"}
            onClick={() => set(0)}
          >
            <Bell />
            <span style={{ position: "absolute", left: 26, top: 0 }}>
              <Badge label="새 신청" value={n} />
            </span>
          </ActionButton>
          <ActionButton variant="secondary" onClick={() => set(n + 1)}>
            신청 추가
          </ActionButton>
        </>
      )}
    </div>
  )
}
