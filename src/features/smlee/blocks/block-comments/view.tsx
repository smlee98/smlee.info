"use client"

import { useRef, useState } from "react"

import { Avatar } from "@/features/smlee/components/avatar"
import { ActionButton } from "@/features/smlee/components/button"
import { Reaction } from "@/features/smlee/components/emoji-reaction-button"
import { Input } from "@/features/smlee/components/input"

import type { CommentsFlowProps } from "./props"

import "./style.css"

export function CommentsFlow({
  comments,
  onReply,
  onEdit,
  onReact,
}: CommentsFlowProps) {
  const [active, setActive] = useState("")
  const [editing, setEditing] = useState(false)
  const [text, setText] = useState("")
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const [reactions, setReactions] = useState<Record<string, string[]>>({})
  const [open, setOpen] = useState<string[]>([])
  const target = useRef<HTMLButtonElement | null>(null)
  function start(id: string, edit: boolean, button: HTMLButtonElement) {
    setActive(id)
    setEditing(edit)
    setText(edit ? (comments.find((c) => c.id === id)?.body ?? "") : "")
    setError("")
    target.current = button
  }
  function close() {
    setActive("")
    setText("")
    setError("")
    requestAnimationFrame(() => target.current?.focus())
  }
  async function send() {
    if (!text.trim() || pending) return
    setPending(true)
    try {
      await (editing ? onEdit : onReply)(active, text.trim())
      if (!editing) setOpen((prev) => [...prev, active])
      close()
    } catch {
      setError("저장하지 못했어요. 입력한 내용은 그대로 남아 있어요.")
    } finally {
      setPending(false)
    }
  }
  function render(c: CommentsFlowProps["comments"][number]) {
    const mine = reactions[c.id] ?? []
    return (
      <article key={c.id} className="smlee-block-comments-comment">
        <div className="smlee-row">
          <Avatar people={[{ name: c.author }]} />
          <h3>{c.author}</h3>
        </div>
        <p>{c.body}</p>
        <div className="smlee-row">
          <Reaction
            reactions={["👍", "💡"].map((emoji) => ({
              emoji,
              count: mine.includes(emoji) ? 1 : 0,
              mine: mine.includes(emoji),
            }))}
            onToggle={(emoji) => {
              setReactions((prev) => ({
                ...prev,
                [c.id]: mine.includes(emoji)
                  ? mine.filter((v) => v !== emoji)
                  : [...mine, emoji],
              }))
              onReact(c.id, emoji)
            }}
          />
          {!c.parentId && (
            <ActionButton
              variant="plain"
              disabled={pending}
              onClick={(e) => start(c.id, false, e.currentTarget)}
            >
              답글
            </ActionButton>
          )}
          <ActionButton
            variant="plain"
            disabled={pending}
            onClick={(e) => start(c.id, true, e.currentTarget)}
          >
            수정
          </ActionButton>
        </div>
        {active === c.id && (
          <div className="smlee-stack">
            <Input
              label={editing ? "댓글 수정" : c.author + "님에게 답글"}
              value={text}
              onChange={setText}
              multiline
              readOnly={pending}
              error={error || undefined}
            />
            <div className="smlee-row">
              <ActionButton
                variant="secondary"
                disabled={pending}
                onClick={close}
              >
                취소
              </ActionButton>
              <ActionButton
                disabled={!text.trim() || pending}
                onClick={() => void send()}
              >
                {editing ? "수정 저장" : "답글 등록"}
              </ActionButton>
            </div>
          </div>
        )}
      </article>
    )
  }
  return (
    <section className="smlee-block-comments">
      <h2>댓글 {comments.length}개</h2>
      {comments
        .filter((c) => !c.parentId)
        .map((c) => {
          const replies = comments.filter((x) => x.parentId === c.id)
          return (
            <div key={c.id}>
              {render(c)}
              {replies.length > 0 && (
                <>
                  <ActionButton
                    variant="plain"
                    className="smlee-block-comments-replies"
                    aria-expanded={open.includes(c.id)}
                    onClick={() =>
                      setOpen((prev) =>
                        prev.includes(c.id)
                          ? prev.filter((t) => t !== c.id)
                          : [...prev, c.id]
                      )
                    }
                  >
                    답글 {replies.length}개{" "}
                    {open.includes(c.id) ? "접기" : "보기"}
                  </ActionButton>
                  {open.includes(c.id) && (
                    <div className="smlee-block-comments-answers">
                      {replies.map(render)}
                    </div>
                  )}
                </>
              )}
            </div>
          )
        })}
    </section>
  )
}
