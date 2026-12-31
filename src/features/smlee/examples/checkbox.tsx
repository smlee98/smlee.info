"use client"

import { useState } from "react"

import { Checkbox } from "@/features/smlee/components/checkbox"

export default function Example({ sample }: { sample: string }) {
  const days = sample === "checkbox-button-group",
    single = sample === "checkbox",
    items = days
      ? ["월", "화", "수", "목", "금"]
      : ["악보", "보면대", "조율기", "연필"]
  const [selected, setSelected] = useState<string[]>([])
  const check = (label: string) => (
    <Checkbox
      key={label}
      checked={selected.includes(label)}
      label={label}
      completed={single}
      onChange={(on) =>
        setSelected(
          on ? [...selected, label] : selected.filter((s) => s !== label)
        )
      }
    />
  )
  return (
    <div className="smlee-checkbox-choices">
      <strong>{days ? "합주 가능한 요일" : "공연 준비물"}</strong>
      {!days && !single && (
        <Checkbox
          label="전체 준비물"
          checked={selected.length === items.length}
          mixed={selected.length > 0 && selected.length < items.length}
          onChange={(on) => setSelected(on ? items : [])}
        />
      )}
      <div className={days ? "smlee-checkbox-pills" : undefined}>
        {(single ? items.slice(0, 1) : items).map(check)}
      </div>
      <output>
        {days
          ? selected.length
            ? items.filter((x) => selected.includes(x)).join("·") +
              "요일에 연습할 수 있어요."
            : "가능한 날을 골라 주세요."
          : selected.length + "개 준비했어요."}
      </output>
    </div>
  )
}
