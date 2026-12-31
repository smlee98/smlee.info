"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Command } from "@/features/smlee/components/command"
import { Label } from "@/features/smlee/components/fieldset"
import { TextInput } from "@/features/smlee/components/input"
import { Slider } from "@/features/smlee/components/slider"

export default function Example() {
  const [volume, adjust] = useState(70)
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState(""),
    [current, setCurrent] = useState("음원 편집")
  return (
    <div className="smlee-command-audio">
      <strong>{current}</strong>
      <ActionButton
        variant="secondary"
        onClick={() => {
          setOpen(true)
          setQuery("")
        }}
      >
        편집 기능 찾기
      </ActionButton>
      <Command
        label="편집 기능"
        items={[
          { id: "반복 구간 설정", label: "반복 구간 설정", shortcut: "R" },
          { id: "소리 줄이기", label: "소리 줄이기", shortcut: "V" },
          { id: "소리 자르기", label: "소리 자르기", shortcut: "C" },
        ]}
        query={query}
        onQueryChange={setQuery}
        open={open}
        onClose={() => setOpen(false)}
        onRun={setCurrent}
      />
      {current === "반복 구간 설정" && (
        <Label>
          반복 시작
          <TextInput type="time" defaultValue="00:30" />
        </Label>
      )}
      {current === "소리 줄이기" && (
        <Slider
          label="소리 크기"
          min={0}
          max={100}
          step={1}
          value={volume}
          onChange={adjust}
        />
      )}
      {current === "소리 자르기" && <p>시작과 끝을 선택해 주세요.</p>}
    </div>
  )
}
