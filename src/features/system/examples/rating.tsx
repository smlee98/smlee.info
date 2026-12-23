"use client"

import { useState } from "react"

import { Rating } from "@/components/ui/rating"

export default function Example() {
  const [score, setScore] = useState(4)
  return (
    <div className="flex items-center gap-3">
      <Rating aria-label="만족도" value={score} onValueChange={setScore} />
      <output className="text-sm tabular-nums">{score}점</output>
    </div>
  )
}
