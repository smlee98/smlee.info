"use client"

import { useRef, useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"

const stops = [
  [
    "부두를 나서며",
    "배가 닿으면 오른쪽으로 걸어요. 짐을 맡길 수 있는 작은 가게가 있어요.",
  ],
  [
    "방파제 길",
    "흰색 선 안쪽으로 걸어요. 길 끝에는 물이 잔잔한 작은 포구가 보여요.",
  ],
  [
    "푸른 등대",
    "어제 보이지 않던 섬이 오늘은 가까이 보여요. 돌아갈 배가 들어오는 시간도 이곳에서 확인할 수 있어요.",
  ],
]
export default function Reading({
  sample,
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [progress, set] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={box}
      role="region"
      aria-label="윤슬섬 산책 안내"
      tabIndex={0}
      onScroll={(e) => {
        const t = e.currentTarget
        set(
          Math.round(
            (t.scrollTop / Math.max(1, t.scrollHeight - t.clientHeight)) * 100
          )
        )
      }}
      style={{
        maxHeight: 330,
        overflowY: "auto",
        overscrollBehavior: "contain",
        scrollPaddingTop: 92,
      }}
    >
      <div
        style={{
          position: "sticky",
          top: 0,
          background: "var(--smlee-surface-base)",
          zIndex: 1,
          padding: "10px 0",
          borderBottom: "2px solid var(--smlee-border-divide)",
          boxShadow:
            sample === "scroll-shadow" && progress > 0
              ? "var(--smlee-shadow-floating)"
              : "none",
        }}
      >
        <div className="smlee-row">
          <b>윤슬섬 산책</b>
          {effect !== "StickyNavigation" && (
            <span className="smlee-caption">{progress}% 읽음</span>
          )}
        </div>
        {(sample === "floating-toc" || effect === "StickyNavigation") && (
          <div className="smlee-row">
            {stops.map(([name], i) => (
              <ActionButton
                variant="plain"
                className="smlee-label"
                key={name}
                onClick={() => {
                  const node = box.current?.querySelectorAll("section")[i]
                  node?.scrollIntoView({ block: "start" })
                  node?.focus({ preventScroll: true })
                }}
              >
                {name}
              </ActionButton>
            ))}
          </div>
        )}
        <div
          style={{
            width: progress + "%",
            display: effect === "StickyNavigation" ? "none" : "block",
            height: 3,
            marginTop: 8,
            background: "var(--smlee-action-primary)",
          }}
        />
      </div>
      {stops.map(([title, body], i) => (
        <section
          tabIndex={-1}
          key={title}
          style={{
            paddingBlock: 26,
            minHeight: 196,
            translate:
              sample === "scroll-reveal" && progress < i * 32
                ? "0 14px"
                : "none",
            transition: "translate 210ms var(--smlee-ease-out)",
          }}
        >
          <h3 className="smlee-title">{title}</h3>
          <p style={{ marginTop: 14 }}>{body}</p>
        </section>
      ))}
    </div>
  )
}
