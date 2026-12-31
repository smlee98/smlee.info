"use client"

import { useState } from "react"

import { ServiceStatusFlow } from "@/features/smlee/blocks/block-service-status"

export default function Example() {
  const [checked, setChecked] = useState(new Date(2026, 5, 17, 13, 10))
  const [recovered, setRecovered] = useState(false)
  const [failed, setFailed] = useState(false)
  const services = [
    {
      id: "photo",
      title: "사진 업로드",
      state: recovered ? "정상" : "지연",
      events: [
        {
          time: new Date(2026, 5, 17, 13, 5),
          message: "사진 처리 지연이 시작됐어요.",
        },
        ...(recovered
          ? [
              {
                time: new Date(2026, 5, 17, 13, 15),
                message: "대기 중이던 사진의 처리를 마쳤어요.",
              },
            ]
          : []),
      ],
    },
    { id: "share", title: "앨범 공유", state: "정상", events: [] },
  ]
  return (
    <ServiceStatusFlow
      services={services}
      checkedAt={checked}
      onRefresh={async () => {
        if (!failed) {
          setFailed(true)
          throw Error()
        }
        setChecked(new Date(2026, 5, 17, 13, 15))
        setRecovered(true)
      }}
    />
  )
}
