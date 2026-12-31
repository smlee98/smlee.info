"use client"

import { useState } from "react"

import { ActionButton } from "@/features/smlee/components/button"
import { Sheet } from "@/features/smlee/components/sheet"

export default function Example({ sample }: { sample: string }) {
  const [open, show] = useState(false),
    [h, size] = useState(40)
  const drawer = sample === "drawer"
  return (
    <>
      <ActionButton onClick={() => show(true)}>
        {drawer ? "대여 영수증" : "도서관 찾기"}
      </ActionButton>
      <Sheet
        open={open}
        edge={drawer ? "right" : "bottom"}
        height={h}
        onHeight={size}
        onClose={() => show(false)}
      >
        <details>
          <summary>열람 규칙</summary>
          <p>예약한 자리에서만 자료를 열람해요.</p>
        </details>
        {[
          "문학",
          "예술",
          "여행",
          "건축",
          "생태",
          "음악",
          "역사",
          "과학",
          "요리",
          "운동",
          "사진",
          "영화",
        ].map((name, i) => (
          <p key={name} style={{ minHeight: 62 }}>
            {drawer
              ? name + " 도서 " + (i + 1) + "권"
              : name + " 자료실 · " + (i + 1) + "층"}
          </p>
        ))}
        <strong>반납은 오후 6시까지 가능해요.</strong>
      </Sheet>
    </>
  )
}
