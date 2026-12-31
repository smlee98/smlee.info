"use client"

import { useState } from "react"
import { Bookmark, Heart, ThumbsUp } from "lucide-react"

import { Toggle } from "@/features/smlee/components/toggle-button"

export default function Example({
  sample,
  effect,
}: {
  sample: string
  effect?: string
}) {
  const [saved, setSaved] = useState(false),
    [mode, setMode] = useState("한 줄"),
    [notes, setNotes] = useState<string[]>([])
  const group = sample === "toggle-button-group"
  const melody = ["도", "레", "미", "솔", "솔", "미", "레", "도"]
  return (
    <div className="smlee-toggle-button-list">
      <div className="smlee-row">
        <strong>봄바람 연습곡</strong>
        <Toggle
          label={
            effect === "GoodClick"
              ? "추천"
              : sample === "toggle-button"
                ? "좋아요"
                : "보관"
          }
          pressed={saved}
          onChange={setSaved}
          icon={
            effect === "GoodClick" ? (
              <ThumbsUp size={21} />
            ) : sample !== "toggle-button" ? (
              <Bookmark size={21} />
            ) : (
              <Heart size={21} />
            )
          }
        />
      </div>
      <div
        className="smlee-row"
        role="group"
        aria-label="악보 배열"
        onKeyDown={(e) => {
          if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return
          const buttons = [...e.currentTarget.querySelectorAll("button")]
          buttons[
            (buttons.indexOf(e.target as HTMLButtonElement) +
              (e.key === "ArrowLeft" ? -1 : 1) +
              buttons.length) %
              buttons.length
          ]?.focus()
        }}
      >
        {["한 줄", "두 줄"].map((label) => (
          <Toggle
            key={label}
            label={label}
            pressed={mode === label}
            onChange={() => setMode(label)}
          />
        ))}
      </div>
      <div className="smlee-toggle-button-score">
        {(mode === "한 줄"
          ? [melody]
          : [melody.slice(0, 4), melody.slice(4)]
        ).map((phrase, row) => (
          <svg
            key={row}
            viewBox="0 0 336 96"
            role="img"
            aria-label={phrase.join(" ")}
          >
            {[26, 34, 42, 50, 58].map((y) => (
              <path
                key={y}
                d={"M8 " + y + "H328"}
                stroke="var(--smlee-border-input)"
                strokeWidth="1"
                opacity=".55"
              />
            ))}
            {phrase.map((note, i) => {
              const x = ((i + 0.5) * 336) / phrase.length
              const y = 66 - ["도", "레", "미", "파", "솔"].indexOf(note) * 4
              return (
                <g
                  key={i}
                  transform={"translate(" + x + " " + y + ")"}
                  fill="var(--smlee-action-primary)"
                >
                  {note === "도" && <path d="M-9 0H9" stroke="currentColor" />}
                  <ellipse rx="6" ry="4" transform="rotate(-20)" />
                  <path d="M5 0V-24" stroke="currentColor" strokeWidth="1.6" />
                  <text
                    y={88 - y}
                    textAnchor="middle"
                    fontSize="13"
                    fill="var(--smlee-text-secondary)"
                  >
                    {note}
                  </text>
                </g>
              )
            })}
          </svg>
        ))}
        {notes.map((x) => (
          <small key={x}>
            {x === "박자"
              ? "한 마디씩 천천히 연주해요."
              : "첫 음에서 숨을 고르세요."}
          </small>
        ))}
      </div>
      {group && (
        <div className="smlee-row">
          {["박자", "호흡"].map((label) => (
            <Toggle
              key={label}
              label={label}
              pressed={notes.includes(label)}
              onChange={(on) =>
                setNotes(
                  on ? [...notes, label] : notes.filter((n) => n !== label)
                )
              }
            />
          ))}
        </div>
      )}
      <output>
        {saved
          ? sample !== "toggle-button"
            ? "내 악보함에 보관했어요."
            : effect === "GoodClick"
              ? "이 곡을 추천했어요."
              : "좋아하는 곡 1개"
          : "악보를 연습해 보세요."}
      </output>
    </div>
  )
}
