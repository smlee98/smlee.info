"use client"

import { useState } from "react"

import { TimeField } from "@/features/smlee/components/time-field"

export default function Example() {
  const [time, setTime] = useState("14:00")
  return (
    <div className="smlee-time-field-studio">
      <TimeField
        value={time}
        label="공방 입실 시각"
        min="09:00"
        max="18:00"
        minuteStep={15}
        onChange={setTime}
      />
      <output>예약한 입실 시각 {time}</output>
    </div>
  )
}
