"use client"

import { useState } from "react"

import { Accordion } from "@/features/smlee/components/accordion"

export default function Example({ sample }: { sample: string }) {
  const [open, setOpen] = useState<string[]>([]),
    single = sample === "disclosure"
  const options = [
    {
      id: "refund",
      title: "환불 규정",
      content: (
        <p>
          공연 사흘 전까지는 전액을 돌려받아요. 이후에는 티켓 한 장당 3,000원을
          빼요.
        </p>
      ),
    },
    {
      id: "entry",
      title: "입장 조건",
      content: (
        <p>공연 30분 전부터 입장할 수 있어요. 예약 번호를 준비해 주세요.</p>
      ),
    },
  ]
  return (
    <div className="smlee-accordion-ticket">
      <strong>실내악 저녁 공연</strong>
      <p>티켓 한 장 27,000원</p>
      <Accordion
        items={single ? options.slice(0, 1) : options}
        open={open}
        onChange={setOpen}
        multiple={sample === "disclosure-group"}
      />
    </div>
  )
}
