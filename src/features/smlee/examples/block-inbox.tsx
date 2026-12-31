"use client"

import { useState } from "react"

import { InboxFlow } from "@/features/smlee/blocks/block-inbox"
import { ActionButton } from "@/features/smlee/components/button"

export default function Example({ sample }: { sample: string }) {
  const [list, setList] = useState([
    {
      id: "1",
      category: "댓글",
      subject: "표지에 새 의견이 달렸어요.",
      unread: true,
    },
    {
      id: "2",
      category: "댓글",
      subject: "제목에 답글이 달렸어요.",
      unread: true,
    },
    {
      id: "3",
      category: "공유",
      subject: "기획안에 초대받았어요.",
      unread: false,
    },
  ])
  const [active, setActive] = useState("")
  const [home, setHome] = useState(false)
  const current = list.find((x) => x.id === active)
  return (
    <div className="smlee-stack">
      {sample === "navbar" && (
        <div className="smlee-row">
          <ActionButton
            variant="secondary"
            onClick={() => {
              setHome(true)
              setActive("")
            }}
          >
            작업실
          </ActionButton>
          <span>{home ? "홈" : "알림함"}</span>
        </div>
      )}
      {home ? (
        <ActionButton onClick={() => setHome(false)}>
          알림함으로 이동
        </ActionButton>
      ) : (
        <>
          {sample === "block-section-nav" && (
            <p className="smlee-muted">
              댓글과 공유를 오가며 읽지 않은 알림을 찾아보세요.
            </p>
          )}
          <InboxFlow
            items={list}
            onOpen={setActive}
            onRead={async (ids, read) =>
              setList((prev) =>
                prev.map((i) =>
                  ids.includes(i.id) ? { ...i, unread: !read } : i
                )
              )
            }
          />
          {current && (
            <aside className="smlee-stack">
              <h3>{current.subject}</h3>
              <p>
                {current.category === "댓글"
                  ? "첫 문단을 조금 짧게 쓰면 어떨까요?"
                  : "기획안에 의견을 남길 수 있어요."}
              </p>
              <ActionButton variant="secondary" onClick={() => setActive("")}>
                목록으로 돌아가기
              </ActionButton>
            </aside>
          )}
          {!list.some((x) => x.id === "4") && (
            <ActionButton
              variant="secondary"
              onClick={() =>
                setList((prev) => [
                  {
                    id: "4",
                    subject: "마감일이 바뀌었어요.",
                    category: "공유",
                    unread: true,
                  },
                  ...prev,
                ])
              }
            >
              새 알림 받기
            </ActionButton>
          )}
        </>
      )}
    </div>
  )
}
