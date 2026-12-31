"use client"

import { useState } from "react"

import { TextAreaControl } from "@/features/smlee/components/input"
import { Tabs } from "@/features/smlee/components/tabs"

export default function Example() {
  const [active, setActive] = useState("시간")
  return (
    <div className="smlee-tabs-visit">
      <strong>봄의 정원 전시</strong>
      <Tabs
        label="관람 안내"
        active={active}
        onChange={setActive}
        items={[
          {
            id: "시간",
            label: "관람 시간",
            content: <p>오전 10시부터 오후 5시까지 문을 열어요.</p>,
          },
          {
            id: "교통",
            label: "대중교통으로 찾아오는 길",
            content: <p>숲길역 2번 출구에서 도보 8분이에요.</p>,
          },
          {
            id: "메모",
            label: "메모",
            content: (
              <TextAreaControl
                aria-label="관람 메모"
                placeholder="보고 싶은 작품을 적어 주세요."
              />
            ),
          },
        ]}
      />
    </div>
  )
}
