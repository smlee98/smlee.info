"use client"

import { useState } from "react"

import { Rating } from "@/features/smlee/components/rating"

export default function Example() {
  const [value, setValue] = useState(3)
  return (
    <div className="smlee-rating-lesson">
      <h3>온라인 피아노 수업</h3>
      <Rating
        label="소리가 얼마나 선명했나요?"
        value={value}
        onChange={setValue}
        labels={[
          "거의 안 들렸어요",
          "자주 끊겼어요",
          "가끔 끊겼어요",
          "잘 들렸어요",
          "아주 선명했어요",
        ]}
      />
      <Rating
        label="수강생 평균"
        value={4.2}
        count={18}
        readOnly
        onChange={() => {}}
      />
    </div>
  )
}
