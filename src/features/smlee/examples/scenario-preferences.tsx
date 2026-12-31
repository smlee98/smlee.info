"use client"

import { useState } from "react"

import { NotificationsFlow } from "@/features/smlee/blocks/block-notifications"
import { ActionButton } from "@/features/smlee/components/button"
import { Layer } from "@/features/smlee/components/modal"

import "./check.css"

export default function Preferences() {
  const [v, save] = useState<Record<string, boolean>>({
    news: false,
    trip: true,
  })
  const [open, toggle] = useState(false)
  return (
    <div className="smlee-stack">
      <p>
        출항 안내 {v.trip ? "받기" : "끄기"} · 새 소식{" "}
        {v.news ? "받기" : "끄기"}
      </p>
      <ActionButton variant="secondary" onClick={() => toggle(true)}>
        알림 설정 열기
      </ActionButton>
      {open && (
        <Layer
          title="알림 설정"
          onClose={() => toggle(false)}
          className="smlee-check-layer"
        >
          <NotificationsFlow
            channels={[
              { id: "trip", title: "출항 안내" },
              { id: "news", title: "새 소식" },
            ]}
            preferences={v}
            onSave={async (next) => {
              save(next)
              toggle(false)
            }}
          />
          <ActionButton variant="secondary" onClick={() => toggle(false)}>
            저장하지 않고 닫기
          </ActionButton>
        </Layer>
      )}
    </div>
  )
}
